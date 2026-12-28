import type { MediaRef, SlotValue, TemplateContent } from "../../schema.ts"
import { ALBA_MANIFEST } from "./manifest.ts"

export interface AlbaProject {
  slug: string
  index: string
  title: string
  location: string
  year: string
  type: "Residential" | "Hospitality" | "Public" | "Restoration"
  area: string
  status: string
  tagline: string
  brief: string
  approach: string
  quote: string
  quoteAuthor: string
  materials: string[]
  team: string[]
  cover: MediaRef
  secondaryImage: MediaRef
}

export interface AlbaEssaySection {
  eyebrow: string
  heading: string
  paragraphs: string[]
}

export interface AlbaEssay {
  slug: string
  index: string
  category: "Process" | "Notes" | "Materials"
  title: string
  excerpt: string
  published: string
  readTime: string
  author: string
  featured?: boolean
  image: MediaRef
  intro: string[]
  sections: AlbaEssaySection[]
}

export interface AlbaStat {
  value: string
  label: string
}

export interface AlbaPrinciple {
  number: string
  title: string
  body: string
}

export interface AlbaOffice {
  city: string
  hours: string
  address: string
  postal: string
  phone: string
}

export interface AlbaPrivacyClause {
  number: string
  title: string
  body: string
}

const img = (src: string, alt: string): MediaRef => ({ media: "image", src, alt })

const PROJECTS: AlbaProject[] = [
  {
    slug: "salt-pavilion",
    index: "01",
    title: "Salt Pavilion",
    location: "Comporta, Portugal",
    year: "2025",
    type: "Hospitality",
    area: "1,240 m²",
    status: "Completed",
    tagline: "Twelve rooms, one pool, and the quiet of the salt flats.",
    brief:
      "A small hotel on the Comporta salt flats for guests who come to do very little. Twelve rooms, one shared table, and a still pool that holds the evening light.",
    approach:
      "Board-marked concrete, low eaves, and pale pine keep the building close to the ground. Every room opens directly onto the water at its own measured height.",
    quote: "Guests hear the wind before they see the building. That was the whole brief.",
    quoteAuthor: "Jordi Puig · Salt Pavilion, Comporta",
    materials: ["Board-marked concrete", "Bleached pine", "Lime render", "Sea rush matting"],
    team: ["Inês Duarte, founding partner", "Mateo Ferrer, architect", "Sofia Almeida, interiors", "Atelier Mar, structure"],
    cover: img("project-salt-pavilion.png", "Salt Pavilion low board-marked concrete facade facing still water in Comporta"),
    secondaryImage: img("project-salt-pavilion-2.png", "Evening reflection across the central pool at Salt Pavilion"),
  },
  {
    slug: "casa-ombra",
    index: "02",
    title: "Casa Ombra",
    location: "Menorca, Spain",
    year: "2024",
    type: "Residential",
    area: "410 m²",
    status: "Completed",
    tagline: "A house that works with the heat, not against it.",
    brief:
      "A family house on a pine slope above Cala Galdana. Stay cool through August without air conditioning, and keep every room one step from the garden.",
    approach:
      "Thick lime walls, deep reveals, and a long shaded loggia do the cooling. Inside, smoked oak and hand-cut stone keep the light soft from morning to dusk.",
    quote: "We built the house around the shade, not the view. The view came anyway.",
    quoteAuthor: "Inês & Tomás Ferreira · Casa Ombra, Menorca",
    materials: ["Lime plaster", "Local sandstone", "Smoked oak", "Hand-laid terracotta"],
    team: ["Inês Duarte, lead architect", "Sofia Almeida, interiors", "Rui Costa, landscape", "Atelier Mar, structure"],
    cover: img("project-casa-ombra.png", "Casa Ombra lime-washed walls and shaded loggia in Menorca"),
    secondaryImage: img("project-casa-ombra-2.png", "Warm afternoon light crossing smoked oak and sandstone inside Casa Ombra"),
  },
  {
    slug: "terrazze",
    index: "03",
    title: "Terrazze",
    location: "Valencia, Spain",
    year: "2025",
    type: "Residential",
    area: "36 homes",
    status: "Completed",
    tagline: "Thirty-six homes, each with a garden in the sky.",
    brief:
      "Affordable housing on a tight city plot in Valencia. Every flat needed outdoor space, cross ventilation, and a quiet view past the street.",
    approach:
      "Stepped terraces give each home a planted garden. Deep concrete balconies shade the glass and turn the facade green by its second summer.",
    quote: "We talk about our terrace first and our kitchen second.",
    quoteAuthor: "Ana Reis · Terrazze, Valencia",
    materials: ["Exposed concrete", "Glazed ceramic tile", "Larch timber", "Native planting"],
    team: ["Inês Duarte, founding partner", "Mateo Ferrer, architect", "Sofia Almeida, interiors", "Atelier Mar, structure"],
    cover: img("project-terrazze.png", "Stepped concrete and planted terraces of Terrazze housing in Valencia"),
    secondaryImage: img("project-terrazze-2.png", "Deep shaded balcony with native Mediterranean planting at Terrazze"),
  },
  {
    slug: "villa-calma",
    index: "04",
    title: "Villa Calma",
    location: "Mallorca, Spain",
    year: "2023",
    type: "Residential",
    area: "620 m²",
    status: "Completed",
    tagline: "A courtyard house that keeps the island sun at arm's length.",
    brief:
      "A holiday home for three generations among the olive terraces of Mallorca. Rooms for everyone to gather, and quiet places to be alone.",
    approach:
      "Rooms wrap a planted courtyard behind thick marès stone walls. Timber screens filter the midday sun so the house stays cool and bright all day.",
    quote: "The courtyard is our living room. The rooms are just where we sleep.",
    quoteAuthor: "Clara Mendes · Villa Calma, Mallorca",
    materials: ["Marès sandstone", "Olive wood", "Lime wash", "Clay floor tiles"],
    team: ["Inês Duarte, founding partner", "Mateo Ferrer, architect", "Sofia Almeida, interiors", "Atelier Mar, structure"],
    cover: img("project-villa-calma.png", "Villa Calma marès stone courtyard surrounded by olive trees in Mallorca"),
    secondaryImage: img("project-villa-calma-2.png", "Filtered timber screen shadows across clay floor tiles at Villa Calma"),
  },
  {
    slug: "the-round-court",
    index: "05",
    title: "The Round Court",
    location: "Puglia, Italy",
    year: "2026",
    type: "Public",
    area: "880 m²",
    status: "In progress",
    tagline: "A round courtyard that gives a small town its square back.",
    brief:
      "A cultural centre for a hill town in Puglia: a library, two galleries, and one room for weddings and town meetings.",
    approach:
      "Every room rings a circular open court of local tuff stone. Shade, water, and long benches make it a public square everyone can use, day or night.",
    quote: "On market days the court fills up before the shops even open.",
    quoteAuthor: "Hugo Bastos · The Round Court, Puglia",
    materials: ["Tuff stone", "Pietra leccese", "White oak", "Polished plaster"],
    team: ["Inês Duarte, founding partner", "Mateo Ferrer, architect", "Sofia Almeida, interiors", "Atelier Mar, structure"],
    cover: img("project-round-court.png", "Circular tuff stone civic courtyard at The Round Court in Puglia"),
    secondaryImage: img("project-round-court-2.png", "Deep arched stone colonnade framing the afternoon square in Puglia"),
  },
  {
    slug: "casa-fornace",
    index: "06",
    title: "Casa Fornace",
    location: "Lisbon, Portugal",
    year: "2024",
    type: "Restoration",
    area: "2,100 m²",
    status: "Completed",
    tagline: "An old kiln works, brought back without losing its scars.",
    brief:
      "A former ceramics factory in Lisbon turned into studios, a café, and six apartments. Keep the brick vaults, the chimney, and the soot marks.",
    approach:
      "We repaired the brick vaults by hand and slid new timber floors lightly between them. New work stays quieter so the old building leads.",
    quote: "They added as little as they could, and repaired everything they could.",
    quoteAuthor: "Marta Vidal · Casa Fornace, Lisbon",
    materials: ["Reclaimed brick", "Lime mortar", "Cork", "Blackened steel"],
    team: ["Inês Duarte, founding partner", "Mateo Ferrer, architect", "Sofia Almeida, interiors", "Atelier Mar, structure"],
    cover: img("project-casa-fornace.png", "Restored brick vaults and timber floors of Casa Fornace in Lisbon"),
    secondaryImage: img("project-casa-fornace-2.png", "Lime mortar and reclaimed brick masonry detail inside Casa Fornace"),
  },
]

const ESSAYS: AlbaEssay[] = [
  {
    slug: "drawing-the-light-before-the-plan",
    index: "01",
    category: "Process",
    title: "Drawing the light before the plan",
    excerpt:
      "Why every project starts with a sun study, and how a single afternoon on site can reshape a floor plan.",
    published: "Nov 17, 2026",
    readTime: "6 min",
    author: "Inês Duarte",
    featured: true,
    image: img("journal-drawing-light.png", "Sun study sketches and compass on limestone studio table"),
    intro: [
      "Every Alba project starts the same way: a day on site with a compass, a notebook, and nothing else. Before we draw a single wall, we draw the light.",
      "On the first visit we arrive before sunrise and leave after dark. We mark where the first light lands, where the shade falls at noon, and which corner of the plot still holds warmth at eight in the evening.",
    ],
    sections: [
      {
        eyebrow: "Sun Study",
        heading: "Letting the site decide the plan",
        paragraphs: [
          "Those field notes become a simple model of the site turned through every month of the year. It is the most useful drawing we make, and it costs almost nothing.",
          "By the end of the week the study has usually told us where the living room belongs, which walls need deep thermal mass, and where a single narrow window will carry the evening across the floor.",
        ],
      },
    ],
  },
  {
    slug: "in-praise-of-the-colonnade",
    index: "02",
    category: "Notes",
    title: "In praise of the colonnade",
    excerpt:
      "Shade you can walk through. The oldest and most generous idea in warm-climate building.",
    published: "Oct 1, 2026",
    readTime: "4 min",
    author: "Sofia Almeida",
    image: img("journal-colonnade.png", "Rhythmic stone colonnade casting deep cool shadows"),
    intro: [
      "Walk through any southern town at two in the afternoon and you will find people under the arches. A colonnade gives the street a roof without taking away the air, turning a hot facade into a place to pause.",
    ],
    sections: [
      {
        eyebrow: "Depth",
        heading: "A threshold between inside and out",
        paragraphs: [
          "For a house it does the same quiet work at domestic scale. A row of columns a few metres from the glass keeps high summer sun off the glazing while welcoming low winter sun deep into the rooms.",
          "It also gives every room a generous threshold—somewhere between inside and out for a chair, a lunch table, or a pot of rosemary.",
        ],
      },
    ],
  },
  {
    slug: "lime-stone-and-patience",
    index: "03",
    category: "Materials",
    title: "Lime, stone and patience",
    excerpt:
      "The three materials we reach for first, and why we let them age instead of trying to keep them new.",
    published: "Aug 20, 2026",
    readTime: "5 min",
    author: "Inês Duarte",
    image: img("journal-lime-stone.png", "Hand-troweled lime plaster meeting local quarried stone"),
    intro: [
      "We choose materials by how they will look in twenty years, not on the day we hand over the keys. Lime, local stone, and oak all pass that test.",
      "Lime plaster breathes. It lets walls move moisture naturally, keeps rooms comfortable without machinery, and gathers a soft, uneven glow in low light.",
    ],
    sections: [
      {
        eyebrow: "Patience",
        heading: "Letting a house age honestly",
        paragraphs: [
          "Stone from the nearest quarry ties a house directly to its ground. It travels less, matches the surrounding hillside, and local masons already know how to lay it.",
          "Patience is the hardest material to specify. Lime needs weeks to cure slowly—yet that slowness is precisely what gives a wall a quiet century of life.",
        ],
      },
    ],
  },
  {
    slug: "a-house-that-waits-for-the-tide",
    index: "04",
    category: "Notes",
    title: "A house that waits for the tide",
    excerpt:
      "Notes from a lakeside retreat: building low, building light, and letting the water set the rhythm of the rooms.",
    published: "Jul 29, 2026",
    readTime: "4 min",
    author: "Mateo Ferrer",
    image: img("journal-tide.png", "Single-storey timber and concrete pavilion overlooking calm coastal water"),
    intro: [
      "The site was a narrow strip between pine forest and water, and the brief was simple: a place to sit and watch the weather.",
      "We kept the house to a single storey and lifted it just enough for the tide to rise and fall beneath the deck. Every room faces the horizon.",
    ],
    sections: [
      {
        eyebrow: "Weather",
        heading: "Designing for wind and horizon",
        paragraphs: [
          "Most of the design happened standing on the shore at different hours, watching where the glare softened and where the afternoon breeze arrived.",
          "Windows stop at the height of a seated eye, so the water stays present whether you are reading in a chair or waking in bed.",
        ],
      },
    ],
  },
  {
    slug: "the-room-that-holds-the-afternoon",
    index: "05",
    category: "Process",
    title: "The room that holds the afternoon",
    excerpt:
      "How we place a single window to carry low winter sun across a living room and into the evening.",
    published: "Jun 11, 2026",
    readTime: "3 min",
    author: "Sofia Almeida",
    image: img("project-casa-ombra-2.png", "Low golden afternoon sun crossing a plaster living room wall"),
    intro: [
      "In a warm climate the finest light arrives late. We plan living rooms around that final hour, when the sun drops low enough to reach the back wall.",
    ],
    sections: [
      {
        eyebrow: "Evening",
        heading: "A room lit from within",
        paragraphs: [
          "It is rarely the largest window that does the work. Often it is a narrow, deep opening set exactly where evening sun can enter without overheating the floor at noon.",
          "Deep reveals soften the brightness as it enters, and warm matte lime finishes hold that glow long after the sun has moved behind the ridge.",
        ],
      },
    ],
  },
  {
    slug: "courtyards-for-hot-summers",
    index: "06",
    category: "Notes",
    title: "Courtyards for hot summers",
    excerpt:
      "Why a small planted court cools a house more quietly than any machine we could install.",
    published: "Apr 27, 2026",
    readTime: "4 min",
    author: "Inês Duarte",
    image: img("journal-courtyards.png", "Planted stone courtyard shaded by olive branches"),
    intro: [
      "A courtyard is the oldest cooling system we know. Shaded, planted, and open to the night sky, it draws cool air down after sunset and holds it through the morning.",
    ],
    sections: [
      {
        eyebrow: "Air",
        heading: "Rooms that breathe",
        paragraphs: [
          "We proportion our courts so surrounding walls shade most of the paving by midday, then plant them densely with citrus and ferns to soften the dry air. A shallow stone basin drops the breeze another few degrees.",
          "Bedrooms sit on the shaded side so windows can stay open all summer—the quietest comfort a house can offer.",
        ],
      },
    ],
  },
  {
    slug: "timber-that-is-allowed-to-grey",
    index: "07",
    category: "Materials",
    title: "Timber that is allowed to grey",
    excerpt:
      "We leave larch and chestnut untreated. Here is what a facade looks like after five winters.",
    published: "Mar 8, 2026",
    readTime: "3 min",
    author: "Mateo Ferrer",
    image: img("journal-timber.png", "Weathered silver-grey larch cladding meeting warm limestone"),
    intro: [
      "Freshly milled timber is loud. After a few coastal winters, untreated larch and chestnut settle into a soft silver that sits effortlessly beside stone and sea.",
    ],
    sections: [
      {
        eyebrow: "Weathering",
        heading: "Five winters on",
        paragraphs: [
          "We detail cladding so rain sheds cleanly and every board dries from behind—good detailing matters far more than any chemical varnish or stain.",
          "Timber greys unevenly at first, faster where rain strikes and slower under the eaves. By year five the facade settles into a calm patina that needs no scaffolding and no repainting.",
        ],
      },
    ],
  },
]

const STUDIO_STATS: AlbaStat[] = [
  { value: "17", label: "Years of practice" },
  { value: "22", label: "Architects and makers" },
  { value: "140+", label: "Projects built" },
  { value: "03", label: "Countries we build in" },
]

const STUDIO_BELIEFS: AlbaPrinciple[] = [
  {
    number: "01",
    title: "Read the land first",
    body: "Every project begins with unhurried time on site: where the sun rises, where the wind turns, and how the ground slopes.",
  },
  {
    number: "02",
    title: "Build with nearby materials",
    body: "Local stone, breathable lime plaster, and untreated timber tie a house to its climate and let it age with grace.",
  },
  {
    number: "03",
    title: "Design the shade",
    body: "In warm places, comfort comes from deep eaves, loggias, courtyards, and cross-ventilation before mechanical systems.",
  },
  {
    number: "04",
    title: "Stay close to the craft",
    body: "The same small team draws the architecture, the rooms inside, and the garden outside—seeing every joint through to handover.",
  },
]

const STUDIO_DISCIPLINES: AlbaPrinciple[] = [
  {
    number: "01",
    title: "Architecture",
    body: "New houses, coastal retreats, and civic buildings drawn by hand first and guided from site walk to keys.",
  },
  {
    number: "02",
    title: "Interiors",
    body: "Joined timber, stone benches, linen light, and quiet storage conceived together with the building envelope.",
  },
  {
    number: "03",
    title: "Landscape",
    body: "Dry-stone terraces, planted courtyards, and native Mediterranean species that thrive on rainwater and sun.",
  },
  {
    number: "04",
    title: "Restoration",
    body: "Careful repair of historic stone, brick vaults, and farmhouses—adding as little as possible while preserving memory.",
  },
]

const OFFICES: AlbaOffice[] = [
  {
    city: "Lisbon",
    hours: "Mon – Fri · 9:00 – 18:00",
    address: "Rua das Flores 28",
    postal: "1200-195 Lisbon, Portugal",
    phone: "+351 21 000 0000",
  },
  {
    city: "Palma",
    hours: "Mon – Fri · 9:00 – 17:00",
    address: "Carrer del Sol 4",
    postal: "07001 Palma, Mallorca",
    phone: "+34 971 000 000",
  },
]

const PRIVACY_CLAUSES: AlbaPrivacyClause[] = [
  {
    number: "01",
    title: "Who we are",
    body: "Alba Atelier is an architecture and interiors studio with offices in Lisbon and Palma. We are responsible for the personal data you share with us through this website.",
  },
  {
    number: "02",
    title: "What we collect",
    body: "When you write to us through the contact form we keep your name, email address, site location, project type, and the message you send. We never ask for more than we need to reply.",
  },
  {
    number: "03",
    title: "How we use it",
    body: "We use your details only to answer your enquiry and, if we work together, to run your project. We never sell your data or share it for third-party marketing.",
  },
  {
    number: "04",
    title: "Retention & deletion",
    body: "Write to hello@alba.studio at any time to request a copy of what we hold or ask us to delete your correspondence permanently.",
  },
]

export const ALBA_CONTENT: TemplateContent = {
  nav: [...ALBA_MANIFEST.nav],
  slots: {
    "common.brand": "ALBA",
    "common.brandFull": "Alba Atelier",
    "common.tagline": "Architecture for warm places",
    "common.contactCta": "Contact us",
    "common.email": "hello@alba.studio",

    "home.hero.eyebrow": "Alba Atelier · Lisbon & Palma",
    "home.hero.title": "Architecture for warm places.",
    "home.hero.subtitle": "Calm buildings, made to last.",
    "home.hero.lead":
      "We design quiet homes and retreats that sit lightly on the land, built from timber, stone, and warm light.",
    "home.hero.cta": "Book a consultation",
    "home.hero.image": img("hero-architecture.png", "Warm limestone architectural pavilion overlooking Mediterranean pines"),

    "home.intro.eyebrow": "Who we are",
    "home.intro.title":
      "For seventeen years, Alba has shaped homes, cabins, and quiet retreats for warm landscapes.",
    "home.intro.body":
      "Today we are twenty-two architects, interior designers, and makers who guide every project from the very first site walk to the day you move in.",
    "home.intro.cta": "Meet the studio",
    "home.intro.image": img("studio-lisbon.png", "Alba Atelier architects reviewing limestone models in Lisbon"),

    "home.projects.eyebrow": "Selected Work",
    "home.projects.title": "Six houses and public rooms",
    "home.projects.viewAll": "All projects",

    "home.journal.eyebrow": "Journal",
    "home.journal.title": "Notes on light, material, and slow building",
    "home.journal.viewAll": "Read all essays",

    "projects.hero.eyebrow": "Projects (06)",
    "projects.hero.title": "Selected work",
    "projects.hero.lead":
      "Houses, retreats, restorations, and civic spaces—newest first. Every one starts with a walk on the site and ends with the keys in your hand.",
    "projects.items": PROJECTS as unknown as SlotValue,

    "journal.hero.eyebrow": "Journal (07)",
    "journal.hero.title": "Notes from the studio",
    "journal.hero.lead":
      "Short reads on sun studies, stone, timber, and the quiet work of building well in warm climates.",
    "journal.essays": ESSAYS as unknown as SlotValue,

    "studio.hero.eyebrow": "Our Story (2009–26)",
    "studio.hero.title": "Since the first drawing, our focus has stayed the same: houses that are calm to live in and slow to age.",
    "studio.hero.caption": "Lisbon studio, 2026",
    "studio.hero.image": img("studio-lisbon.png", "Sunlit architectural studio in Lisbon with stone and timber samples"),
    "studio.mission.eyebrow": "Our Mission",
    "studio.mission.title":
      "Design homes that belong to their land, build them with honest nearby materials, and stay close long after the family moves in.",
    "studio.mission.body":
      "It began with a simple belief: a quiet house, well made, changes how a family lives. In 2009 that belief became one drawing table in Lisbon, and it still guides every project today.",
    "studio.stats": STUDIO_STATS as unknown as SlotValue,
    "studio.beliefs": STUDIO_BELIEFS as unknown as SlotValue,
    "studio.disciplines": STUDIO_DISCIPLINES as unknown as SlotValue,
    "studio.craftImage": img("studio-craft.png", "Timber joinery and limestone material library at Alba Atelier"),

    "contact.hero.eyebrow": "Contact (Lisbon · Palma)",
    "contact.hero.title": "Begin a project.",
    "contact.hero.lead":
      "Tell us about your site, your plans, and your timing. A partner reads every message and replies within two working days.",
    "contact.image": img("studio-atelier.png", "Alba Atelier consultation room in Lisbon"),
    "contact.offices": OFFICES as unknown as SlotValue,
    "contact.form.submit": "Send enquiry",
    "contact.form.confirmed": "Thank you. A partner from our Lisbon or Palma studio will reply within two working days.",

    "privacy.eyebrow": "Legal",
    "privacy.title": "Privacy & cookies",
    "privacy.lead":
      "What we keep when you write to us, why we keep it, and how to ask us to delete it. Short, plain, and honest.",
    "privacy.updated": "Last updated 13 December 2026",
    "privacy.clauses": PRIVACY_CLAUSES as unknown as SlotValue,

    "cta.eyebrow": "Begin a project",
    "cta.title": "Let's build something quiet that lasts.",
    "cta.body": "Whether you have a coastal plot, a stone ruin, or an early sketch, we would love to walk the site with you.",
    "cta.button": "Start a conversation",

    "notFound.code": "404 · Page not found",
    "notFound.title": "Nothing built here yet.",
    "notFound.body": "The page you are looking for has moved, or never existed.",
    "notFound.primary": "Back to home",
    "notFound.secondary": "See all projects",

    "footer.summary":
      "Quiet homes and retreats that sit lightly on the land, built from timber, stone, and warm light, for people who plan to stay.",
    "footer.copyright": "© 2026 Alba Atelier · Lisbon & Palma",
  },
}
