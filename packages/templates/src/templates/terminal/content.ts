import type { MediaRef, TemplateContent } from "../../schema.ts"

export interface TerminalProjectItem {
  id: string
  name: string
  meta: string
  kind: string
  role: string
  blurb: string
  href?: string
  image?: MediaRef
  highlights: string[]
}

export interface TerminalHistoryItem {
  title: string
  when: string
  text: string
}

export interface TerminalEraItem {
  id: string
  years: string
  mark: string
  title: string
  note: string
  traits: string[]
}

export interface TerminalClientItem {
  name: string
  url: string
  scope: string
}

export interface TerminalPhotoItem {
  title: string
  camera: string
  media: MediaRef
}

export interface TerminalArticleSection {
  heading: string
  quote?: string
  paragraphs: string[]
}

export interface TerminalArticle {
  slug: string
  title: string
  date: string
  readTime: string
  excerpt: string
  cover: MediaRef
  intro: string[]
  sections: TerminalArticleSection[]
}

export interface TerminalCommandLinkItem {
  command: string
  hint: string
  href: string
}

export const TERMINAL_CONTENT: TemplateContent = {
  nav: [
    { label: "Desktop", href: "/" },
    { label: "Work", href: "/#work" },
    { label: "Writing", href: "/writing" },
    { label: "History", href: "/#history" },
    { label: "Contact", href: "/#contact" },
  ],
  slots: {
    "brand.name": "Zac Nielson",
    "brand.handle": "zac@terminal",
    "brand.role": "Designer & Founder",
    "brand.location": "Utah & Las Vegas",
    "brand.status": "Building Visual Explorer",
    "brand.bio":
      "Designer and founder with fifteen years across software, templates, brand partnerships, and physical businesses. Currently building Visual Explorer — an archive of the best design on the internet, credited to the people who made it.",
    "brand.email": "hello@zacnielson.com",
    "brand.copyright": "© 2026 Zac Nielson",

    "home.window.title": "zac — desktop — workspace",
    "home.window.subtitle": "Select a folder in the sidebar to inspect products, archives, photography, and career notes.",
    "home.hero.eyebrow": "DESKTOP OS · VERSION 2026",
    "home.hero.headline": "Quiet, plain, and defined.",
    "home.hero.lead":
      "I design products I own, publish Framer systems, partner with creative software teams on X, and write about craft, pricing, and worldview.",

    "home.work.title": "Selected work",
    "home.work.subtitle": "Six folders covering products, templates, client archives, photography, and detailing.",
    "home.work.items": [
      {
        id: "visual-explorer",
        name: "Visual Explorer",
        meta: "No. 1",
        kind: "Founder",
        role: "Founder, designer",
        blurb:
          "Visual Explorer is where most of my days go. It is an archive of the best design on the internet, with credit to the people who made it. I founded it, I design it, and I run it.",
        href: "https://visualexplorer.app",
        image: {
          media: "image",
          src: "visual-explorer.webp",
          alt: "Visual Explorer design archive interface",
          width: 1920,
          height: 1203,
          status: "optimized-reference",
        },
        highlights: ["Curated design archive", "Creator attribution first", "Built & operated solo"],
      },
      {
        id: "framer",
        name: "Framer",
        meta: "12 live",
        kind: "Templates & components",
        role: "Designer, seller",
        blurb:
          "Website templates, components, and plugins on the Framer Marketplace. Sawtooth, Goldenhour, and Burnt are the three people ask about most. Each one started as a site I wanted to exist.",
        href: "https://www.framer.com/@zacherynielson/",
        image: {
          media: "image",
          src: "design-archive.webp",
          alt: "Framer marketplace templates and component systems",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
        highlights: ["12 published templates", "Custom code components", "Marketplace creator"],
      },
      {
        id: "x-partnerships",
        name: "X / Twitter",
        meta: "Paid",
        kind: "Brand partnerships",
        role: "Creator",
        blurb:
          "Paid product launches and demos for Adobe, Framer, GoDaddy, Contra, Wix, treg AI, and Monid. I make every post myself and only work with tools I would actually use.",
        highlights: ["Adobe, Framer, GoDaddy, Contra", "Custom product demos", "High-signal design audience"],
      },
      {
        id: "design-archive",
        name: "Design",
        meta: "2012–2025",
        kind: "Client work, closed",
        role: "Designer & consultant",
        blurb:
          "Brand, web, and product design for clients from 2012 to 2025. The client books are closed; the best of those fifteen years lives in the archive.",
        image: {
          media: "image",
          src: "design-archive.webp",
          alt: "Archive of client web and brand design systems",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
        highlights: ["15 years of client craft", "Web, app & UI/UX", "Books closed in 2025"],
      },
      {
        id: "photography",
        name: "Photography",
        meta: "Personal",
        kind: "Photographs",
        role: "Photographer",
        blurb:
          "I carry a camera most places. Quiet light, architecture, desert roads, and machines — these are the frames I kept over the years.",
        image: {
          media: "image",
          src: "photo-01.jpg",
          alt: "Personal photography capture from the archive",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
        highlights: ["35mm & digital frames", "Light & texture studies", "Ongoing personal archive"],
      },
      {
        id: "detailing",
        name: "Detailing",
        meta: "Career",
        kind: "Auto detailing",
        role: "Owner, detailer",
        blurb:
          "Coaticlab in Northern Utah, then Spades Motorsports in Las Vegas. Before the screens there were cars, and building two paint protection studios taught me that the finish is the whole product.",
        image: {
          media: "image",
          src: "detailing-01.jpg",
          alt: "Automotive paint protection and detailing studio finish",
          width: 1500,
          height: 2000,
          status: "optimized-reference",
        },
        highlights: ["Coaticlab · Northern Utah", "Spades Motorsports · Las Vegas", "Finish is the product"],
      },
    ] satisfies TerminalProjectItem[],

    "home.photos.title": "Contact sheet",
    "home.photos.subtitle": "Five frames from the personal photography folder.",
    "home.photos.items": [
      {
        title: "Frame 01",
        camera: "35mm · Natural light",
        media: {
          media: "image",
          src: "photo-01.jpg",
          alt: "Photography study 01",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
      },
      {
        title: "Frame 02",
        camera: "35mm · Afternoon",
        media: {
          media: "image",
          src: "photo-02.jpg",
          alt: "Photography study 02",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
      },
      {
        title: "Frame 03",
        camera: "50mm · Dusk",
        media: {
          media: "image",
          src: "photo-03.jpg",
          alt: "Photography study 03",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
      },
      {
        title: "Frame 04",
        camera: "35mm · Street",
        media: {
          media: "image",
          src: "photo-04.jpg",
          alt: "Photography study 04",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
      },
      {
        title: "Frame 05",
        camera: "50mm · Detail",
        media: {
          media: "image",
          src: "photo-05.jpg",
          alt: "Photography study 05",
          width: 1920,
          height: 1440,
          status: "optimized-reference",
        },
      },
    ] satisfies TerminalPhotoItem[],

    "home.history.title": "History & Eras",
    "home.history.subtitle": "Fifteen years across design studios, physical businesses, and software products.",
    "home.history.items": [
      {
        title: "Founder, Visual Explorer",
        when: "Current",
        text: "The design platform for inspiration and creative business. My main focus.",
      },
      {
        title: "Content Creator on X/Twitter",
        when: "2020 to now",
        text: "Brand partnerships with Adobe, Framer, GoDaddy, Contra, Wix, treg AI, and Monid.",
      },
      {
        title: "Corporate Manager, Fortune 500",
        when: "2025",
        text: "Operations and team leadership inside a publicly traded company.",
      },
      {
        title: "Founder, Spades Motorsports",
        when: "2020",
        text: "Ceramic coating and paint protection studio in Las Vegas.",
      },
      {
        title: "Founder, Coaticlab",
        when: "2018",
        text: "Automotive detailing studio built from scratch in Northern Utah.",
      },
      {
        title: "Freelance Designer",
        when: "2012 to 2025",
        text: "Web, app, UI/UX designer and consultant. Client books now closed.",
      },
    ] satisfies TerminalHistoryItem[],

    "home.eras.items": [
      {
        id: "now",
        years: "Now",
        mark: "2026",
        title: "Quiet and small",
        note: "Where the work is today: stone grey, plain, and defined. Most of it goes into Visual Explorer and essays.",
        traits: ["1px hairlines", "Monospace metadata", "Zero ornament"],
      },
      {
        id: "glass",
        years: "2020 to 2023",
        mark: "2021",
        title: "Soft glass",
        note: "Translucent panels, generous corner radii, and fluid spring motion across interactive sites and prototypes.",
        traits: ["Backdrop blur", "Soft depth", "Spring physics"],
      },
      {
        id: "flat",
        years: "2015 to 2019",
        mark: "2016",
        title: "Flat and thin",
        note: "The shine came off, typography got lighter, and grid discipline replaced drop shadows.",
        traits: ["Swiss grids", "High contrast", "System typography"],
      },
      {
        id: "gloss",
        years: "2011 to 2014",
        mark: "2011",
        title: "Gloss",
        note: "Where I started. Every button had a specular highlight and I drew each bezel by hand.",
        traits: ["Hand-drawn icons", "Tactile surfaces", "Craft obsession"],
      },
    ] satisfies TerminalEraItem[],

    "home.partners.title": "Partners & Inquiries",
    "home.partners.subtitle": "Selected companies I have partnered with on launches, demos, and product storytelling.",
    "home.partners.items": [
      { name: "Visual Explorer", url: "https://visualexplorer.app", scope: "Founder" },
      { name: "Adobe", url: "https://www.adobe.com", scope: "Launch partner" },
      { name: "Framer", url: "https://www.framer.com/@zacherynielson/", scope: "Templates & demos" },
      { name: "GoDaddy", url: "https://www.godaddy.com", scope: "Creator campaign" },
      { name: "Contra", url: "https://contra.com", scope: "Creator partner" },
      { name: "Wix", url: "https://www.wix.com", scope: "Product spotlight" },
      { name: "treg AI", url: "https://treg.to", scope: "Launch film" },
      { name: "Monid", url: "https://monid.ai", scope: "Product demo" },
    ] satisfies TerminalClientItem[],

    "writing.title": "Writing Desk",
    "writing.subtitle": "Essays on worldview, pricing, leverage, and building things you own.",
    "writing.articles": [
      {
        slug: "design-is-an-unfair-advantage",
        title: "Design is an Unfair Advantage. Most Designers Waste It on Clients",
        date: "2026-12-07",
        readTime: "9 min read",
        excerpt:
          "Skills depreciate. A worldview compounds. Why designers should build a body of thought, make things they own, and treat design as an advantage, not a job title.",
        cover: {
          media: "image",
          src: "essay-unfair-advantage.jpg",
          alt: "Orbit lines and squares turning around a glowing white point",
          width: 1920,
          height: 768,
          status: "optimized-reference",
        },
        intro: [
          "Imagine spending fifteen years becoming exceptional at something, then waking up to find the world does not value it the way it used to. That is the risk of building your creative identity around a skill.",
          "Skills decide what you can do. A worldview decides what you do with it. Skills depreciate with every new technology and every month you stop practicing. A worldview compounds across industries, mediums, and decades.",
        ],
        sections: [
          {
            heading: "I. The fragility of a professional identity",
            paragraphs: [
              "Call yourself only a designer and you quietly cap your opportunities at every stage of your life. You start running everything through the lens of your job: design problems to solve, design clients to win, and design skills to learn.",
              "Knowing how to shape perception, communicate an idea, and make complex things desirable is extraordinarily valuable in almost any business. A homepage I designed for a local detailing shop pulled me into the detailing business, where I built my first million-dollar company.",
              "A specialist sees a new technology and asks, 'Will this replace me?' An entrepreneurial creative sees the same technology and asks, 'What will this let me become?'",
            ],
          },
          {
            heading: "II. A skill vs. a worldview",
            paragraphs: [
              "When tools become free and execution becomes instant, taste and judgment become the scarce resource. Your worldview is the set of convictions you hold about what matters, what should exist, and what deserves attention.",
              "You cannot outsource a worldview to a prompt. It is earned through years of noticing, building, shipping, and paying attention to what people actually respond to.",
            ],
          },
          {
            heading: "III. Sell what you create, not your ability to create",
            paragraphs: [
              "Client work rents your hours and hands the equity to someone else. Products, archives, writing, and templates let your judgment work while you sleep.",
              "Design is a starting point, not a destination. Use it to build things with your own name on the door.",
            ],
          },
        ],
      },
      {
        slug: "designer-with-no-clients-2027",
        title: "How I'd Spend 2027 As a Designer With No Clients",
        date: "2026-12-06",
        readTime: "6 min read",
        excerpt:
          "No clients and no budget is the best design education there is. Daily practice, cold outreach, and using AI to move faster while you keep the decisions.",
        cover: {
          media: "image",
          src: "essay-no-clients-2027.jpg",
          alt: "A cursor standing in the light of a door opening in the dark",
          width: 1920,
          height: 768,
          status: "optimized-reference",
        },
        intro: [
          "No budget and no clients is the best design education you will ever get. Back in 2016, I had been designing for four years and had never had a breakthrough project.",
          "It was small work with small budgets. I kept assuming the missing piece was something I had to buy — a better laptop, better software, more money — when it was hiding in plain sight: daily deliberate output.",
        ],
        sections: [
          {
            heading: "1. Practice the craft every day",
            paragraphs: [
              "Nobody is stopping you from redesigning a product you admire, building a component library, or publishing a concept before noon. Volume creates taste faster than reading about taste ever will.",
              "Treat an empty calendar like studio time. Ship one finished artifact every single week and put it where people can see it.",
            ],
          },
          {
            heading: "2. Finding the work is the work",
            quote: "“A product, I thought, speaks for itself, or it doesn’t. Now we understand that the most important thing we do is market the product.”",
            paragraphs: [
              "Most designers treat outreach like a chore they will stop doing once they are good enough. The opposite is true: distribution is half the craft.",
              "Write directly to founders whose products you already understand. Show them a concrete improvement instead of sending a generic portfolio link.",
            ],
          },
          {
            heading: "3. Let AI move you faster. Keep the decisions.",
            paragraphs: [
              "Use new tools to collapse the distance between an idea and a live prototype, but never hand over the judgment call on spacing, copy, pacing, or hierarchy.",
              "You are a business. Act like one: measure what lands, cut what drags, and keep compounding in public.",
            ],
          },
        ],
      },
      {
        slug: "10x-your-design-prices",
        title: "How to 10x Your Design Prices in One Afternoon (Without getting better at design)",
        date: "2026-12-02",
        readTime: "7 min read",
        excerpt:
          "The work sets the floor. The buyer sets the ceiling. Why talented designers undercharge, the four-level buyer ladder, and an afternoon exercise to re-aim.",
        cover: {
          media: "image",
          src: "essay-10x-prices.jpg",
          alt: "Stacks of coins rising left to right, the tallest lit by a spotlight",
          width: 1920,
          height: 768,
          status: "optimized-reference",
        },
        intro: [
          "I am not the best designer you know. There are thousands of designers with sharper visual skills than mine. Yet I have sold single projects for $10k to $100k more times than I can count — not because I am more talented, but because the person buying the work determines what it is worth.",
          "Craft is the floor, not the ceiling. Most designers spend their whole careers raising the floor while someone else sets the ceiling.",
        ],
        sections: [
          {
            heading: "I. The work doesn't set the price. The belief does.",
            quote: "“Price is what you pay. Value is what you get.” — Warren Buffett",
            paragraphs: [
              "Show a crisp, fast, high-converting website to a small local shop and they see five pages to compare against a $16/month builder. Show the exact same work to a company losing deals to a better-positioned competitor and they see revenue walking out the front door.",
              "Nothing in the file changed. Same hours, same craft, same skill. One buyer sees a cost; the other sees an asset.",
            ],
          },
          {
            heading: "II. Nobody wants a website",
            quote: "“People don’t want to buy a quarter-inch drill. They want a quarter-inch hole.” — Theodore Levitt",
            paragraphs: [
              "Building two automotive paint protection businesses in Northern Utah and Las Vegas taught me customer psychology faster than any agency could. Nobody buys ceramic coating because they love chemistry; they buy how the car feels when they walk up to it.",
              "In design, nobody buys Figma frames. They buy clarity, conversion, authority, and speed.",
            ],
          },
          {
            heading: "III. Rework who you sell to in one afternoon",
            quote: "“Men are disturbed not by things, but by the views which they take of things.” — Epictetus",
            paragraphs: [
              "Audit your last ten inquiries. Circle the buyers who measured outcomes instead of hours. Rewrite your positioning, case studies, and opening questions exclusively for that buyer.",
              "The work sets the floor. Choosing the right room sets the ceiling.",
            ],
          },
        ],
      },
      {
        slug: "ai-design-your-own-replacement",
        title: "You’ve Been Using AI to Design Your Own Replacement.",
        date: "2026-11-13",
        readTime: "6 min read",
        excerpt:
          "AI will not make most designers better. It will make them cheaper. How to build the eye, write prompts like briefs, and keep the final say on every decision.",
        cover: {
          media: "image",
          src: "essay-ai-replacement.jpg",
          alt: "A small cursor under a spotlight beside a large dotted cursor in the dark",
          width: 1920,
          height: 768,
          status: "optimized-reference",
        },
        intro: [
          "AI will not make you a better designer. It will make most designers cheaper. For fifteen years, a big part of what clients paid for was the wait: things took a while, so they cost a lot. That deal is over.",
          "If the main thing you offer is making something look passable, you are now competing with software that produces a passable version in a minute.",
        ],
        sections: [
          {
            heading: "I. Not just in the file. In the business.",
            paragraphs: [
              "Most designers want AI inside the canvas to push pixels faster. The bigger leverage sits in the parts of the business where money actually changes hands: shipping, distribution, operations, and iteration speed.",
              "The opportunity is not just to make the same thing faster. It is to remove the friction that used to sit between the decision and the result.",
            ],
          },
          {
            heading: "II. A prompt is a brief. Write it like one.",
            paragraphs: [
              "Vague prompts produce average outputs because average is the statistical center of everything ever published. Strong creative direction specifies constraints, tension, typography, pacing, and what to leave out.",
              "Good designers become excellent when they treat generation as a fast junior studio and keep editorial authority over every final pixel.",
            ],
          },
          {
            heading: "III. The order matters.",
            paragraphs: [
              "Build the eye first. Learn why a layout breathes, why a headline lands, and why a flow removes hesitation. Then use every tool available to multiply that eye.",
              "Speed without taste only ships forgettable work faster.",
            ],
          },
        ],
      },
    ] satisfies TerminalArticle[],

    "notFound.prompt": "zac@terminal ~ % ",
    "notFound.path": "/missing-directory",
    "notFound.errorText": "cd: no such file or directory:",
    "notFound.message": "That route moved, or never existed. Try one of these commands:",
    "notFound.footer": "Press return while focused to jump back to the desktop.",
    "notFound.links": [
      { command: "cd ~", hint: "desktop home", href: "/" },
      { command: "open work", hint: "selected projects", href: "/#work" },
      { command: "open writing", hint: "4 essays & notes", href: "/writing" },
      { command: "open history", hint: "career & eras", href: "/#history" },
    ] satisfies TerminalCommandLinkItem[],
  },
}
