import type { MediaRef, TemplateContent } from "../../schema.ts"

export type StubworkOutcome = {
  value: string
  label: string
}

export type StubworkJob = {
  slug: string
  jobCode: string
  title: string
  summary: string
  client: string
  year: string
  shipped: string
  services: string[]
  brief: string
  answer: string
  outcomes: StubworkOutcome[]
  quote: string
  quoteAuthor: string
  cover: MediaRef
  secondary: MediaRef
}

export type StubworkMetric = {
  label: string
  value: string
  caption: string
}

export type StubworkService = {
  kicker: string
  title: string
  description: string
  image: MediaRef
}

export type StubworkStep = {
  step: string
  title: string
  description: string
}

export type StubworkTeamMember = {
  name: string
  role: string
  bio: string
  photo: MediaRef
}

export type StubworkSocialLink = {
  label: string
  href: string
}

const JOBS: StubworkJob[] = [
  {
    slug: "brine",
    jobCode: "Job 26-014",
    title: "Brine",
    summary: "A pickle brand that looks as lively as it tastes.",
    client: "Brine Ferments",
    year: "2026",
    shipped: "03.26",
    services: ["Identity", "Packaging", "Web shop"],
    brief:
      "Brine started at a Saturday market and outgrew its hand-written labels. The founders wanted shops to notice the jars from across the aisle, without losing the warmth of the market stall.",
    answer:
      "A rounded wordmark that wobbles a little, one deep green for every jar and a pale lime that changes per flavour. All labels print in one press run, and the web shop sells from a single page.",
    outcomes: [
      { value: "8", label: "flavours on one label system" },
      { value: "1", label: "press run prints every label" },
      { value: "2", label: "delis ordered before tasting a jar" },
    ],
    quote: "Our jars are the first thing people pick up now. Two delis ordered before they had tasted anything.",
    quoteAuthor: "Femke Brand, co-founder of Brine",
    cover: { media: "image", src: "work-brine.jpg", alt: "Brine Ferments pickle jar packaging and label system" },
    secondary: { media: "image", src: "work-brine-2.jpg", alt: "Brine single-page web shop and flavour lineup" },
  },
  {
    slug: "harbour-baths",
    jobCode: "Job 25-031",
    title: "Harbour Baths",
    summary: "A public pool people can find, read and book in a minute.",
    client: "City of Rotterdam, Sport",
    year: "2025",
    shipped: "09.25",
    services: ["Identity", "Signage", "Website"],
    brief:
      "The baths reopened after a long renovation with three entrances, a new timetable and signs nobody read. The city wanted fewer phone calls and more early swimmers.",
    answer:
      "Big blue signs you can read without your glasses, a timetable that fits on a towel tag, and a booking site that works with wet thumbs.",
    outcomes: [
      { value: "40 to 5", label: "phone calls a day about opening times" },
      { value: "3", label: "entrances, one set of signs" },
      { value: "7:00", label: "lane fully booked every morning" },
    ],
    quote: "Calls about opening times went from forty a day to five, and the seven o'clock lane is full every morning.",
    quoteAuthor: "Joost Dekker, pool manager",
    cover: { media: "image", src: "work-harbour-baths.jpg", alt: "Harbour Baths Rotterdam public pool signage" },
    secondary: { media: "image", src: "work-harbour-baths-2.jpg", alt: "Harbour Baths timetable and mobile lane booking" },
  },
  {
    slug: "lantern-hall",
    jobCode: "Job 25-022",
    title: "Lantern Hall",
    summary: "A concert hall look that works at poster size and phone size.",
    client: "Lantern Hall Foundation",
    year: "2025",
    shipped: "06.25",
    services: ["Identity", "Posters", "Ticketing"],
    brief:
      "A hall of nine hundred seats with a programme from choirs to techno needed one look that would not favour any of them, and that its own team could use every week.",
    answer:
      "A lantern shape that frames every act, a deep violet and a hot pink, and a poster system the hall fills in itself in under an hour.",
    outcomes: [
      { value: "1 hour", label: "to make a week of posters in-house" },
      { value: "900", label: "seats, one look for every act" },
      { value: "2", label: "colours: deep violet and hot pink" },
    ],
    quote: "We make our own posters now, in an hour, and they still look like us.",
    quoteAuthor: "Sanne Vliet, programmer",
    cover: { media: "image", src: "work-lantern-hall.jpg", alt: "Lantern Hall concert poster system" },
    secondary: { media: "image", src: "work-lantern-hall-2.jpg", alt: "Lantern Hall ticketing and mobile programme" },
  },
  {
    slug: "atlas-rope",
    jobCode: "Job 24-047",
    title: "Atlas Rope Co.",
    summary: "Climbing rope sold on strength, not on adrenaline.",
    client: "Atlas Rope Company",
    year: "2024",
    shipped: "11.24",
    services: ["Brand", "Web shop", "Packaging"],
    brief:
      "Atlas makes ropes in Eindhoven and sold them through dealers. They wanted to sell direct without looking like every other extreme sports brand.",
    answer:
      "Sunflower yellow and black from the safety tag, the test numbers in plain view, and a shop where every rope shows its breaking strain before its price.",
    outcomes: [
      { value: "8 months", label: "until direct sales passed dealers" },
      { value: "22 kN", label: "breaking strain, shown before the price" },
      { value: "2", label: "colours, taken from the safety tag" },
    ],
    quote: "Direct sales passed dealer sales in the first eight months.",
    quoteAuthor: "Mo Haddad, founder",
    cover: { media: "image", src: "work-atlas-rope.jpg", alt: "Atlas Rope Co. climbing rope packaging and safety tags" },
    secondary: { media: "image", src: "work-atlas-rope-2.jpg", alt: "Atlas Rope Co. direct-to-climber specification sheet" },
  },
  {
    slug: "polder-cycles",
    jobCode: "Job 24-019",
    title: "Polder Cycles",
    summary: "An e-bike for flat cities, launched with two words: ride flat.",
    client: "Polder Cycles",
    year: "2024",
    shipped: "04.24",
    services: ["Website", "Campaign", "Launch"],
    brief:
      "A new e-bike with no gears and a range of 120 km had to launch in three cities in one spring, with one small budget.",
    answer:
      "One orange, one line and a website that books a test ride in two taps. Billboards along the bike lanes did the rest.",
    outcomes: [
      { value: "1,400", label: "test rides booked in the first month" },
      { value: "1 in 3", label: "of them came from the billboards" },
      { value: "2 taps", label: "to book a test ride" },
    ],
    quote: "1,400 test rides booked in the first month, a third of them from the billboards.",
    quoteAuthor: "Lotte Smit, marketing lead",
    cover: { media: "image", src: "work-polder-cycles.jpg", alt: "Polder Cycles city e-bike campaign billboard" },
    secondary: { media: "image", src: "work-polder-cycles-2.jpg", alt: "Polder Cycles two-tap test ride booking flow" },
  },
  {
    slug: "kade-archive",
    jobCode: "Job 23-040",
    title: "Kade Archive",
    summary: "Two hundred years of harbour photographs, searchable from the sofa.",
    client: "Kade City Archive",
    year: "2023",
    shipped: "10.23",
    services: ["Website", "Exhibition", "Wayfinding"],
    brief:
      "The archive held 60,000 scanned photographs and a search page only staff could use. It wanted the city to browse its own history.",
    answer:
      "A calm pale blue site that starts with a street name instead of a search form, and an exhibition that sends visitors home with the address.",
    outcomes: [
      { value: "6x", label: "more visits in the first year" },
      { value: "60,000", label: "harbour photographs to browse" },
      { value: "1", label: "street name is all you type" },
    ],
    quote: "Visits went up six times in the first year; most of them start from a street name.",
    quoteAuthor: "Hanna Groen, head of collections",
    cover: { media: "image", src: "work-kade-archive.jpg", alt: "Kade City Archive exhibition and digital browse experience" },
    secondary: { media: "image", src: "work-kade-archive-2.jpg", alt: "Kade Archive street-name photographic index" },
  },
  {
    slug: "good-fern",
    jobCode: "Job 23-012",
    title: "Good Fern",
    summary: "A plant shop that sends ferns by post and keeps them alive.",
    client: "Good Fern Plant Shop",
    year: "2023",
    shipped: "05.23",
    services: ["Identity", "Web shop", "Packaging"],
    brief:
      "Two florists wanted to sell plants online without the plants or the brand arriving damaged.",
    answer:
      "A soft pink that survives a cardboard box, care cards for every plant and a shop that asks where your window faces before it sells you anything.",
    outcomes: [
      { value: "2%", label: "of orders returned, at most" },
      { value: "1", label: "care card with every plant" },
      { value: "2", label: "florists, now a shop by post" },
    ],
    quote: "Returns dropped to under two percent, and the care cards became the thing people post.",
    quoteAuthor: "Noor and Bas Willems, owners",
    cover: { media: "image", src: "work-good-fern.jpg", alt: "Good Fern postal box and botanical care cards" },
    secondary: { media: "image", src: "work-good-fern-2.jpg", alt: "Good Fern window-orientation plant selector" },
  },
  {
    slug: "northline-ferries",
    jobCode: "Job 22-028",
    title: "Northline Ferries",
    summary: "Signs and an app that get two million passengers on the right boat.",
    client: "Northline Ferries",
    year: "2022",
    shipped: "08.22",
    services: ["Wayfinding", "App", "Identity"],
    brief:
      "Five ferry lines, one quay and passengers in a hurry. The old signs used four colours that meant different things on each pier.",
    answer:
      "One deep teal for the company, one mint for where you board, and an app that shows the same sign you are standing in front of.",
    outcomes: [
      { value: "50%", label: "fewer missed sailings" },
      { value: "2M", label: "passengers a year on the quay" },
      { value: "5", label: "ferry lines, one sign system" },
    ],
    quote: "Missed sailings halved in the first summer.",
    quoteAuthor: "Erik Sol, operations director",
    cover: { media: "image", src: "work-northline-ferries.jpg", alt: "Northline Ferries pier wayfinding signage" },
    secondary: { media: "image", src: "work-northline-ferries-2.jpg", alt: "Northline Ferries live boarding app" },
  },
]

const METRICS: StubworkMetric[] = [
  { label: "At the long table", value: "6", caption: "People. The ones you meet are the ones who do the work." },
  { label: "Jobs shipped", value: "310", caption: "Identities, packaging and websites since 2014." },
  { label: "Still with us", value: "90%", caption: "Of our clients keep us on after launch." },
]

const SERVICES: StubworkService[] = [
  {
    kicker: "Brand",
    title: "Identity",
    description: "Name, wordmark, colour and type, and the few rules that keep them together on every surface.",
    image: { media: "image", src: "service-brand.jpg", alt: "Brand identity guidelines and wordmark specimen" },
  },
  {
    kicker: "Digital",
    title: "Websites",
    description: "Designed and built in-house, fast to load and easy for your own team to edit.",
    image: { media: "image", src: "service-digital.jpg", alt: "In-house responsive website design and engineering" },
  },
  {
    kicker: "Print",
    title: "Packaging",
    description: "Boxes, labels and jars that survive the warehouse and still sell on the shelf.",
    image: { media: "image", src: "service-print.jpg", alt: "Tactile print packaging and labels on shelf" },
  },
  {
    kicker: "Launch",
    title: "Campaigns",
    description: "Posters, launch films and social posts that make one idea loud for a season.",
    image: { media: "image", src: "service-launch.jpg", alt: "Seasonal launch posters and campaign materials" },
  },
]

const PROCESS: StubworkStep[] = [
  {
    step: "Step 01",
    title: "Brief",
    description: "One afternoon at your place. We leave with a one-page brief you sign off.",
  },
  {
    step: "Step 02",
    title: "Proof",
    description: "Sketches and prototypes within two weeks, tested with real customers.",
  },
  {
    step: "Step 03",
    title: "Build",
    description: "Design and code in the same room, shown to you every Friday.",
  },
  {
    step: "Step 04",
    title: "Launch",
    description: "We ship, measure for a month and fix what the numbers show.",
  },
]

const TEAM: StubworkTeamMember[] = [
  {
    name: "Ilse Moreau",
    role: "Founder, creative director",
    bio: "Started Nodd at a kitchen table in 2014 and still draws every first sketch.",
    photo: { media: "image", src: "team-ilse.jpg", alt: "Portrait of Ilse Moreau, Founder and creative director" },
  },
  {
    name: "Jonas Brink",
    role: "Design lead",
    bio: "Type, colour and the rules that keep a brand together on every surface.",
    photo: { media: "image", src: "team-jonas.jpg", alt: "Portrait of Jonas Brink, Design lead" },
  },
  {
    name: "Amara Owusu",
    role: "Lead developer",
    bio: "Builds the sites in the same room the designs are made, so nothing gets lost.",
    photo: { media: "image", src: "team-amara.jpg", alt: "Portrait of Amara Owusu, Lead developer" },
  },
  {
    name: "Ruben Hartog",
    role: "Strategy and copy",
    bio: "Writes the brief with you, and later every word on the site.",
    photo: { media: "image", src: "team-ruben.jpg", alt: "Portrait of Ruben Hartog, Strategy and copy" },
  },
]

const CLIENTS: string[] = [
  "Brine",
  "Harbour Baths",
  "Lantern Hall",
  "Atlas Rope Co.",
  "Polder Cycles",
  "Kade Archive",
  "Good Fern",
  "Northline Ferries",
  "Oever Hotel",
  "Stadsbrouwerij Noord",
]

const SOCIALS: StubworkSocialLink[] = [
  { label: "Instagram", href: "https://instagram.com" },
  { label: "LinkedIn", href: "https://linkedin.com" },
  { label: "Behance", href: "https://behance.net" },
]

export const STUBWORK_CONTENT: TemplateContent = {
  nav: [
    { label: "Home", href: "/" },
    { label: "Work", href: "/work" },
    { label: "Studio", href: "/studio" },
    { label: "Design System", href: "/design-system" },
  ],
  slots: {
    "brand.name": "Nodd",
    "brand.wordmark": "nodd",
    "brand.tagline": "Brand and web studio in Rotterdam. Since 2014.",
    "brand.location": "Rotterdam, NL",
    "brand.email": "hello@nodd.studio",
    "brand.phone": "+31 10 214 06 26",
    "brand.address": "Keilestraat 9F, 3029 BP Rotterdam",
    "brand.copyright": "Copyright 2026 Nodd Studio",
    "brand.socials": SOCIALS,
    "home.hero.wordmark": "nodd",
    "home.hero.tagline": "Brand and web studio in Rotterdam. Since 2014.",
    "home.hero.booking": "Booking projects from March 2027",
    "home.intro.lead":
      "Nodd is a brand and web studio in Rotterdam. We make identities, packaging and websites for companies that make real things, and we stay on after launch.",
    "home.intro.body":
      "Six people at one long table, no account managers. You talk to the designers and developers who do the work, from the first sketch to the last fix after launch.",
    "home.metrics": METRICS,
    "home.cases.eyebrow": "Cases",
    "home.cases.heading": "Every ticket opens the whole job: the brief, our answer and what changed after launch.",
    "home.cases.body": "Five jobs we are proud of, from the brief on paper to the thing on the shelf.",
    "home.board.heading": "Every job on the board",
    "home.board.cta": "See all 8 projects",
    "home.whyNodd.heading": "Why Nodd?",
    "home.whyNodd.body":
      "We say yes to fewer projects, so the ones we take get our full attention, from the strategy to the last pixel.",
    "home.whyYou.heading": "Why you?",
    "home.whyYou.body":
      "You make something people can hold, use or visit, and you want the brand and the website to feel like it. Tell us about it; the first call costs nothing.",
    "home.services.heading": "Services",
    "home.services.subtitle": "Four things we do, usually together, always with the same people from brief to launch.",
    "home.services.items": SERVICES,

    "work.header.title": "Work",
    "work.header.subtitle": "8 jobs, every one with its brief, our answer and what changed after launch.",
    "work.items": JOBS,
    "work.clients": CLIENTS,

    "studio.header.title": "Studio",
    "studio.header.lead":
      "Nodd is a brand and web studio in Rotterdam. We make identities, packaging and websites for companies that make real things, and we stay on after launch.",
    "studio.header.body":
      "Six people at one long table, no account managers. You talk to the designers and developers who do the work, from the first sketch to the last fix after launch.",
    "studio.hero.image": {
      media: "image",
      src: "studio-table.jpg",
      alt: "Nodd Studio long worktable in Rotterdam",
    },
    "studio.process.heading": "How we work",
    "studio.process.subtitle":
      "Every project runs on one ticket, from the first afternoon at your place to the month after launch.",
    "studio.process.items": PROCESS,
    "studio.team.heading": "The team",
    "studio.team.items": TEAM,
    "studio.contact.heading": "Contact",
    "studio.contact.subtitle": "Tell us what you make. We answer within two working days.",

    "designSystem.title": "Design system, Stubwork",
    "designSystem.subtitle":
      "Every semantic colour token, text style and component of this template, with its name. Change a token once in the Theme Workbench and every page follows.",

    "notFound.job": "Job 404",
    "notFound.title": "This ticket is void.",
    "notFound.body": "The page you asked for is not on the board. It may have moved, or the link has a typo.",
    "notFound.cta": "Back to the board",
  },
}
