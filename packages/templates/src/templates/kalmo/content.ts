import type { MediaRef, TemplateContent } from "../../schema.ts"

export interface KalmoLink {
  label: string
  href: string
}

export interface KalmoHeroSlide {
  id: string
  headline: string
  room: string
  name: string
  price: string
  href: string
  image: MediaRef
}

export interface KalmoProduct {
  slug: string
  number: string
  name: string
  category: "Sofas" | "Chairs" | "Tables" | "Lighting" | "Bedroom" | "Workspace"
  room: "living-room" | "dining-room" | "bedroom" | "workspace"
  roomLabel: string
  badge: string
  price: number
  rating: string
  reviews: number
  leadTime: string
  dimensions: string
  materials: string
  finishes: string[]
  description: string
  image: MediaRef
}

export interface KalmoRoom {
  slug: "living-room" | "dining-room" | "bedroom" | "workspace"
  name: string
  headline: string
  summary: string
  pieceCount: string
  image: MediaRef
}

export interface KalmoJournalArticle {
  slug: string
  category: string
  readTime: string
  date: string
  title: string
  excerpt: string
  author: string
  image: MediaRef
  paragraphs: string[]
}

export interface KalmoInfoDoc {
  slug: string
  title: string
  updated: string
  summary: string
  sections: Array<{ heading: string; body: string }>
}

export interface KalmoRule {
  index: string
  title: string
  body: string
}

export interface KalmoWorkshop {
  city: string
  role: string
  address: string
  hours: string
  makers: string
}

export const KALMO_CONTENT: TemplateContent = {
  nav: [
    { label: "Shop", href: "/shop" },
    { label: "Rooms", href: "/rooms" },
    { label: "Journal", href: "/journal" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  slots: {
    "brand.name": "Kalmo",
    "brand.tagline": "Solid-wood furniture, made to order in Porto, Aarhus, and Valencia. Built to be lived on, and passed on.",
    "brand.announcement": "Showrooms in Porto, Aarhus and Valencia · Free delivery and placement in eight countries",

    "home.hero.slides": [
      {
        id: "slide-lune",
        headline: "Solid-wood furniture, made slowly to order.",
        room: "Living room",
        name: "Lune Three-Seater",
        price: "$3,460",
        href: "/products/lune-three-seater",
        image: { media: "image", src: "hero-living.jpg", alt: "Sunlit living room with Kalmo Lune Three-Seater sofa" },
      },
      {
        id: "slide-oaken",
        headline: "Dining tables oil-finished to age with the room.",
        room: "Dining room",
        name: "Oaken Dining Table",
        price: "$2,680",
        href: "/products/oaken-dining-table",
        image: { media: "image", src: "hero-dining.jpg", alt: "Solid oak dining table and chairs in morning light" },
      },
      {
        id: "slide-dune",
        headline: "Signed by the maker who planed and jointed the frame.",
        room: "Workshop",
        name: "Dune Curved Sofa",
        price: "$3,890",
        href: "/products/dune-curved-sofa",
        image: { media: "image", src: "hero-craft.jpg", alt: "Hand-finished solid wood joinery in the Kalmo workshop" },
      },
    ],

    "home.rooms.eyebrow": "Shop by room",
    "home.rooms.title": "Furnish one room at a time, or the whole house.",
    "home.rooms.body":
      "Every piece is drawn to sit with the rest, so a sofa bought this year still looks right beside a table bought in five.",
    "home.rooms.cta": { label: "Explore all rooms", href: "/rooms" },

    "home.featured.eyebrow": "Made to order",
    "home.featured.title": "Signature pieces from our three workshops",
    "home.featured.cta": { label: "Shop all furniture", href: "/shop" },

    "home.craft.eyebrow": "Our way of making",
    "home.craft.title": "Built slowly by hand, and made to be repaired, not replaced.",
    "home.craft.body":
      "Every frame starts as rough-sawn oak, walnut, or ash from replanted European forests, then planed, dowelled, and oil-finished by the team that signs it. We keep every pattern on file so a worn cover can be replaced years from now.",
    "home.craft.cta": { label: "Read our story", href: "/about" },
    "home.craft.image": {
      media: "image",
      src: "about-porto.jpg",
      alt: "The Porto joinery workshop in morning light",
    },

    "home.journal.eyebrow": "Journal",
    "home.journal.title": "Notes on living slowly, and keeping things well.",
    "home.journal.cta": { label: "Read the journal", href: "/journal" },

    "shop.header.eyebrow": "Shop · Made to order",
    "shop.header.title": "Everything we make, built after you order it.",
    "shop.header.body":
      "Pick a piece, a timber finish, and an upholstery cloth. We send complimentary swatches before cutting a single board.",

    "products.items": [
      {
        slug: "lune-three-seater",
        number: "01",
        name: "Lune Three-Seater",
        category: "Sofas",
        room: "living-room",
        roomLabel: "Living room",
        badge: "Bestseller",
        price: 3460,
        rating: "4.9",
        reviews: 512,
        leadTime: "6–8 weeks",
        dimensions: "W 228 × D 94 × H 76 cm",
        materials: "Kiln-dried European white oak, washed Belgian linen, feather-wrapped latex core",
        finishes: ["Natural Oak / Oat Linen", "Smoked Oak / Sand Bouclé", "Ash / Moss Wool"],
        description:
          "A deep, low-slung three-seater framed in solid white oak with fully removable zip covers and refillable down-wrapped cushions.",
        image: { media: "image", src: "prod-lune-sofa.jpg", alt: "Lune Three-Seater sofa in oat linen" },
      },
      {
        slug: "dune-curved-sofa",
        number: "02",
        name: "Dune Curved Sofa",
        category: "Sofas",
        room: "living-room",
        roomLabel: "Living room",
        badge: "New",
        price: 3890,
        rating: "4.8",
        reviews: 88,
        leadTime: "7–9 weeks",
        dimensions: "W 242 × D 102 × H 74 cm",
        materials: "Steam-bent ash rail, solid beech sub-frame, heavy Kvadrat wool bouclé",
        finishes: ["Whitewashed Ash / Chalk Bouclé", "Oiled Walnut / Warm Clay", "Natural Oak / Slate Wool"],
        description:
          "Gentle architectural sweep designed to anchor an open-plan living space without turning its back on the room.",
        image: { media: "image", src: "prod-dune-sofa.jpg", alt: "Dune Curved Sofa in chalk wool bouclé" },
      },
      {
        slug: "sable-modular-sofa",
        number: "03",
        name: "Sable Modular Sofa",
        category: "Sofas",
        room: "living-room",
        roomLabel: "Living room",
        badge: "Made to order",
        price: 4280,
        rating: "4.9",
        reviews: 204,
        leadTime: "6–8 weeks",
        dimensions: "W 280 × D 106 × H 72 cm",
        materials: "Solid oak plinth, concealed brass connectors, stone-washed heavy cotton",
        finishes: ["Natural Oak / Warm Stone", "Smoked Oak / Charcoal Linen"],
        description:
          "Three interlocking seating modules that reconfigure easily when you move house—built on an exposed solid oak plinth.",
        image: { media: "image", src: "prod-sable-sofa.jpg", alt: "Sable Modular Sofa in warm stone linen" },
      },
      {
        slug: "bloom-armchair",
        number: "04",
        name: "Bloom Armchair",
        category: "Chairs",
        room: "living-room",
        roomLabel: "Living room",
        badge: "Back in stock",
        price: 1240,
        rating: "4.8",
        reviews: 164,
        leadTime: "4–5 weeks",
        dimensions: "W 78 × D 82 × H 78 cm",
        materials: "Turned solid oak legs, wool felt upholstery, bridle leather armrests",
        finishes: ["Natural Oak / Rust Wool", "Walnut / Oat Linen", "Ash / Moss Felt"],
        description:
          "A generous reading armchair with a softly pitched backrest and hand-stitched saddle leather arm wraps.",
        image: { media: "image", src: "prod-bloom-chair.jpg", alt: "Bloom Armchair in rust wool and oak" },
      },
      {
        slug: "pebble-coffee-table",
        number: "05",
        name: "Pebble Coffee Table",
        category: "Tables",
        room: "living-room",
        roomLabel: "Living room",
        badge: "Bestseller",
        price: 980,
        rating: "4.9",
        reviews: 241,
        leadTime: "3–4 weeks",
        dimensions: "W 125 × D 72 × H 36 cm",
        materials: "32mm solid European oak top, hand-chamfered edge, hard-wax oil",
        finishes: ["Natural Oiled Oak", "Smoked Oak", "Oiled Walnut"],
        description:
          "Organic river-stone silhouette carved from three wide planks of solid oak and finished with breathable hard-wax oil.",
        image: { media: "image", src: "prod-pebble-table.jpg", alt: "Pebble Coffee Table in natural oiled oak" },
      },
      {
        slug: "oaken-dining-table",
        number: "06",
        name: "Oaken Dining Table",
        category: "Tables",
        room: "dining-room",
        roomLabel: "Dining room",
        badge: "Signature",
        price: 2680,
        rating: "4.9",
        reviews: 318,
        leadTime: "5–6 weeks",
        dimensions: "W 240 × D 98 × H 75 cm",
        materials: "Full-length European white oak staves, wedged mortise-and-tenon trestles",
        finishes: ["Natural Oiled Oak", "Soap-Washed Oak", "Smoked Oak"],
        description:
          "Seats eight comfortably without apron interference. Oil-finished so a spilled glass of wine wipes clean and light marks sand out in minutes.",
        image: { media: "image", src: "prod-oaken-table.jpg", alt: "Oaken Dining Table in solid white oak" },
      },
      {
        slug: "wren-dining-chair",
        number: "07",
        name: "Wren Dining Chair",
        category: "Chairs",
        room: "dining-room",
        roomLabel: "Dining room",
        badge: "Bestseller",
        price: 490,
        rating: "4.9",
        reviews: 412,
        leadTime: "3–4 weeks",
        dimensions: "W 52 × D 51 × H 79 cm",
        materials: "Steam-bent ash backrest, woven Danish paper cord seat",
        finishes: ["Natural Ash / Natural Cord", "Smoked Oak / Black Cord"],
        description:
          "Light enough to lift with one hand, supportive enough for a four-hour dinner. Woven by hand in our Aarhus workshop.",
        image: { media: "image", src: "prod-wren-chair.jpg", alt: "Wren Dining Chair with woven cord seat" },
      },
      {
        slug: "tove-counter-stool",
        number: "08",
        name: "Tove Counter Stool",
        category: "Chairs",
        room: "dining-room",
        roomLabel: "Dining room",
        badge: "Made to order",
        price: 440,
        rating: "4.8",
        reviews: 129,
        leadTime: "3–4 weeks",
        dimensions: "W 44 × D 42 × H 66 cm",
        materials: "Solid oak frame, dished saddle seat, brushed brass footrest",
        finishes: ["Natural Oak", "Oiled Walnut", "Black-Stained Ash"],
        description:
          "Sculpted saddle seat proportioned for kitchen islands, reinforced with a solid brass kick-rail that develops a warm patina.",
        image: { media: "image", src: "prod-tove-stool.jpg", alt: "Tove Counter Stool in solid oak" },
      },
      {
        slug: "halo-pendant",
        number: "09",
        name: "Halo Pendant",
        category: "Lighting",
        room: "dining-room",
        roomLabel: "Dining room",
        badge: "New",
        price: 520,
        rating: "4.8",
        reviews: 76,
        leadTime: "2–3 weeks",
        dimensions: "Ø 48 × H 22 cm",
        materials: "Spun matte aluminum shade, turned oak collar, braided linen cord",
        finishes: ["Limestone White / Oak", "Warm Charcoal / Walnut"],
        description:
          "Diffused warm downlight engineered to illuminate a dining table evenly without glare across the faces sitting around it.",
        image: { media: "image", src: "prod-halo-pendant.jpg", alt: "Halo Pendant hanging lamp over dining table" },
      },
      {
        slug: "arc-bed-frame",
        number: "10",
        name: "Arc Bed Frame",
        category: "Bedroom",
        room: "bedroom",
        roomLabel: "Bedroom",
        badge: "Signature",
        price: 2290,
        rating: "4.9",
        reviews: 185,
        leadTime: "5–7 weeks",
        dimensions: "W 172 × D 214 × H 92 cm (Queen)",
        materials: "Solid European oak rails, Japanese interlocking corner joinery, birch slats",
        finishes: ["Natural Oiled Oak", "Oiled Walnut"],
        description:
          "Assembles silently without metal brackets using precision-cut interlocking timber joints that stay creak-free for decades.",
        image: { media: "image", src: "prod-arc-bed.jpg", alt: "Arc Bed Frame in solid European oak" },
      },
      {
        slug: "tern-writing-desk",
        number: "11",
        name: "Tern Writing Desk",
        category: "Workspace",
        room: "workspace",
        roomLabel: "Workspace",
        badge: "Made to order",
        price: 1580,
        rating: "4.9",
        reviews: 147,
        leadTime: "4–5 weeks",
        dimensions: "W 145 × D 68 × H 74 cm",
        materials: "Solid oak worktop, concealed cable trough, two dovetailed drawers",
        finishes: ["Natural Oiled Oak", "Smoked Oak", "Oiled Walnut"],
        description:
          "A calm, slim writing desk with hidden power management and soft-close wooden runners—equally at home in a bedroom corner.",
        image: { media: "image", src: "prod-tern-desk.jpg", alt: "Tern Writing Desk in solid oak" },
      },
      {
        slug: "rook-floor-lamp",
        number: "12",
        name: "Rook Floor Lamp",
        category: "Lighting",
        room: "workspace",
        roomLabel: "Workspace",
        badge: "Most reviewed",
        price: 640,
        rating: "4.8",
        reviews: 218,
        leadTime: "2–3 weeks",
        dimensions: "W 34 × D 34 × H 148 cm",
        materials: "Turned ash stem, brushed brass dimmer, unbleached linen drum shade",
        finishes: ["Natural Ash / Linen", "Walnut / Oat Linen"],
        description:
          "Directional reading light on a weighted cast-iron base with a tactile rotary brass dimmer positioned at hand height.",
        image: { media: "image", src: "prod-rook-lamp.jpg", alt: "Rook Floor Lamp beside a reading chair" },
      },
    ],

    "rooms.header.eyebrow": "Rooms",
    "rooms.header.title": "Four rooms, drawn from the same quiet vocabulary.",
    "rooms.header.body":
      "Browse how our solid-wood pieces live together across living rooms, dining spaces, bedrooms, and home workspaces.",
    "rooms.items": [
      {
        slug: "living-room",
        name: "Living room",
        headline: "Living rooms made for staying in.",
        summary: "Low sofas, round tables, and chairs that turn toward the window. Start with the seat you use every evening, then build around it.",
        pieceCount: "5 pieces",
        image: { media: "image", src: "room-living.jpg", alt: "Calm Scandinavian living room furnished with Kalmo pieces" },
      },
      {
        slug: "dining-room",
        name: "Dining room",
        headline: "Dining rooms for long dinners.",
        summary: "Solid oak tables, chairs you can sit in for hours, and one warm pendant above it all. Finished in hard-wax oil for everyday life.",
        pieceCount: "4 pieces",
        image: { media: "image", src: "room-dining.jpg", alt: "Solid oak dining room with Wren chairs and Halo pendant" },
      },
      {
        slug: "bedroom",
        name: "Bedroom",
        headline: "Bedrooms with less in them.",
        summary: "A low interlocking oak bed, a small table within reach, and warm diffused light for the quietest room in the house.",
        pieceCount: "2 pieces",
        image: { media: "image", src: "room-bedroom.jpg", alt: "Minimalist solid oak bedroom interior" },
      },
      {
        slug: "workspace",
        name: "Workspace",
        headline: "Workspaces that still feel like home.",
        summary: "A slim desk with hidden cabling, a chair with honest lumbar support, and a lamp that lights the page rather than the room.",
        pieceCount: "2 pieces",
        image: { media: "image", src: "room-workspace.jpg", alt: "Natural wood home workspace with Tern writing desk" },
      },
    ],

    "journal.header.eyebrow": "Journal",
    "journal.header.title": "Notes on living slowly, and keeping things well.",
    "journal.header.body": "Care guides, workshop visits, and homes our pieces have settled into. A new essay every other Sunday.",
    "journal.items": [
      {
        slug: "a-reading-corner-in-an-old-bath-townhouse",
        category: "At home",
        readTime: "4 min read",
        date: "May 12, 2026",
        title: "A reading corner in an old Bath townhouse",
        excerpt: "A rust wool armchair, a narrow side table, and a view of the hills. Architect Clara Holt on furnishing the smallest room she has ever loved.",
        author: "Maren Lindholm",
        image: { media: "image", src: "journal-reading.jpg", alt: "Reading corner in a sunlit townhouse" },
        paragraphs: [
          "When Clara Holt bought a narrow Georgian townhouse in Bath, the smallest room on the second floor had been used as a box room for thirty years. Its single tall sash window looked straight out over limestone rooftops toward the green ridge beyond.",
          "Rather than forcing shelving across every wall, she placed one Bloom Armchair angled twenty degrees toward the window, paired it with a Rook Floor Lamp, and left the floorboards bare in pale soap-washed pine.",
          "Good rooms rarely need more furniture; they need one piece proportioned generously enough that you actually want to spend an hour in it.",
        ],
      },
      {
        slug: "inside-the-aarhus-workshop-where-every-frame-is-signed",
        category: "Workshop",
        readTime: "5 min read",
        date: "Apr 28, 2026",
        title: "Inside the Aarhus workshop, where every frame is signed",
        excerpt: "An old harbour print hall where eleven frame makers plane, dowel, and sign every Kalmo sofa and bed before upholstery.",
        author: "Henrik Dalgaard",
        image: { media: "image", src: "journal-workshop.jpg", alt: "Furniture maker inspecting oak joinery in Aarhus" },
        paragraphs: [
          "Every Monday morning, rough-sawn European white oak arrives at Mejlgade 48 after twelve months of air and kiln seasoning. Each plank is chalk-marked by grain direction so rails and legs come from the same log.",
          "We do not use chipboard or hidden staples. Every load-bearing corner is double-dowelled, glued, and clamped overnight. When the frame passes inspection, the maker stamps their initials and the week number beneath the rail.",
          "Ten years from now, if a hinge loosens or a cushion needs refilling, that stamp tells us the exact jig and timber batch used on the day it was made.",
        ],
      },
      {
        slug: "why-we-still-finish-every-table-with-hard-wax-oil",
        category: "Guides",
        readTime: "3 min read",
        date: "Apr 10, 2026",
        title: "Why we still finish every table with hard-wax oil",
        excerpt: "Lacquer looks pristine on day one and chips by year five. Oil bonds into the oak grain and lets you renew a tabletop in twenty minutes.",
        author: "Sofia Mendes",
        image: { media: "image", src: "about-joinery.jpg", alt: "Hand-oiling a solid oak tabletop" },
        paragraphs: [
          "Polyurethane lacquer seals wood under a layer of plastic. It feels cold under your forearms, and once a knife or wine glass breaks the surface, moisture creeps underneath and turns the patch cloudy.",
          "Natural hard-wax oil penetrates the top two millimeters of the timber while leaving the pores tactile and matte. Everyday spills wipe right off, and if a deep ring ever appears, a light pass with fine abrasive and a fresh cloth of oil makes it disappear.",
        ],
      },
      {
        slug: "sleeping-better-in-a-quieter-bedroom",
        category: "At home",
        readTime: "4 min read",
        date: "Mar 22, 2026",
        title: "Sleeping better in a quieter bedroom",
        excerpt: "Removing visual clutter, lowering the bed height, and choosing breathable natural fibres for deeper rest.",
        author: "Maren Lindholm",
        image: { media: "image", src: "journal-bedroom.jpg", alt: "Quiet bedroom with low oak bed and linen" },
        paragraphs: [
          "Most bedrooms accumulate stray furniture: a desk that no longer fits the hall, a chair draped in coats, bright overhead fixtures that feel clinical at ten o'clock at night.",
          "Lowering the sleeping plane with our Arc Bed Frame immediately opens the perceived ceiling height and softens the acoustics of the room when paired with unbleached linen and warm wool underfoot.",
        ],
      },
    ],

    "about.header.eyebrow": "About Kalmo",
    "about.header.title": "We make furniture the slow way, on purpose.",
    "about.header.body":
      "Kalmo started in 2014 with one bench, one sofa frame, and a rule that nothing leaves the workshop until the person who built it signs it.",
    "about.story.image": { media: "image", src: "about-porto.jpg", alt: "Kalmo Porto workshop interior" },
    "about.story.secondaryImage": { media: "image", src: "about-joinery.jpg", alt: "Hand-planed oak mortise and tenon joint" },
    "about.story.title": "Furniture should outlast the trend it was bought in.",
    "about.story.body":
      "Our founders—a boat builder and an upholsterer—met repairing a 1960s sofa that had already outlived three owners. They set out to build new pieces with the same honesty, selling directly from three small workshops without showroom markup.",
    "about.rules": [
      {
        index: "01",
        title: "Solid wood or nothing",
        body: "Every frame is kiln-dried European oak, ash, or walnut joined with dowels and glue. No chipboard, no staples, no veneer hiding what is underneath.",
      },
      {
        index: "02",
        title: "Made when you order it",
        body: "Nothing sits in a warehouse. We cut your timber when your order arrives—eliminating dead stock and seasonal discounting.",
      },
      {
        index: "03",
        title: "Repair before replace",
        body: "Covers unzip, cushions refill, and frames can always return to our bench. We keep patterns and spare hardware for every piece we have ever made.",
      },
    ],
    "about.workshops": [
      {
        city: "Porto",
        role: "Showroom & joinery workshop",
        address: "Rua das Flores 112, 4050-265 Porto, Portugal",
        hours: "Mon–Sat 10:00 – 19:00",
        makers: "9 makers",
      },
      {
        city: "Aarhus",
        role: "Showroom & frame workshop",
        address: "Mejlgade 48, 8000 Aarhus C, Denmark",
        hours: "Mon–Sat 10:00 – 18:00",
        makers: "11 makers",
      },
      {
        city: "Valencia",
        role: "Upholstery & leather studio",
        address: "Carrer de Colón 44, 46004 Valencia, Spain",
        hours: "Mon–Fri 10:00 – 18:00",
        makers: "6 makers",
      },
    ],

    "contact.header.eyebrow": "Contact",
    "contact.header.title": "Write to the workshop.",
    "contact.header.body":
      "Questions about a piece, fabric swatches, trade orders, or a showroom visit all reach the same small team in Porto.",
    "contact.desks": [
      { label: "General", value: "hello@kalmo.studio", href: "mailto:hello@kalmo.studio" },
      { label: "Orders & delivery", value: "orders@kalmo.studio", href: "mailto:orders@kalmo.studio" },
      { label: "Trade & architects", value: "trade@kalmo.studio", href: "mailto:trade@kalmo.studio" },
      { label: "Telephone", value: "+351 220 418 600", href: "tel:+351220418600" },
    ],

    "info.docs": [
      {
        slug: "delivery-and-returns",
        title: "Delivery & returns",
        updated: "Updated January 2026",
        summary: "White-glove room placement, packaging removal, and our 30-day home trial policy.",
        sections: [
          {
            heading: "White-glove delivery",
            body: "Every sofa, bed, and dining table is delivered by a two-person team, carried into your room of choice, assembled on site, and all blankets and crates are taken away.",
          },
          {
            heading: "Returns & repairs",
            body: "If a standard piece does not feel right in your space, contact us within 30 days of delivery for collection. Custom-sized trade pieces are covered under our lifetime structural repair guarantee.",
          },
        ],
      },
      {
        slug: "privacy-policy",
        title: "Privacy policy",
        updated: "Updated January 2026",
        summary: "How Kalmo Studio handles order records, swatch requests, and newsletter preferences.",
        sections: [
          {
            heading: "Data we collect",
            body: "We only collect the contact and delivery information required to build, schedule, and service your furniture order, plus any swatch preferences you explicitly save.",
          },
          {
            heading: "No third-party resale",
            body: "Kalmo Studio never sells or rents customer contact records. You may request export or deletion of your account data at any time by writing to hello@kalmo.studio.",
          },
        ],
      },
      {
        slug: "terms-of-sale",
        title: "Terms of sale",
        updated: "Updated January 2026",
        summary: "Made-to-order scheduling, deposits, timber variation, and our 25-year frame warranty.",
        sections: [
          {
            heading: "Made-to-order lead times",
            body: "Lead times begin once timber finish and fabric swatches are confirmed. We notify you two weeks ahead of completion to schedule a two-hour delivery window.",
          },
          {
            heading: "25-year structural warranty",
            body: "All solid-wood frames are guaranteed against structural failure for 25 years of domestic use, with lifetime paid refurbishment available for upholstery and oil refinishing.",
          },
        ],
      },
      {
        slug: "cookie-policy",
        title: "Cookie policy",
        updated: "Updated January 2026",
        summary: "Minimal essential cookies used to keep your cart and currency preference intact.",
        sections: [
          {
            heading: "Essential cookies only",
            body: "We use strictly necessary browser storage to preserve items in your cart and remember your showroom region. We do not run cross-site advertising trackers.",
          },
        ],
      },
    ],

    "notFound.code": "404",
    "notFound.title": "This room is empty.",
    "notFound.body": "The piece or page you were looking for has moved. Return to the storefront or browse our made-to-order collection.",
    "notFound.cta": { label: "Back to shop", href: "/shop" },

    "footer.copyright": "© 2026 Kalmo Studio. Made to order in Porto, Aarhus & Valencia.",
  },
}
