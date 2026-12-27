import type { TemplateManifest } from "../../schema.ts"

/** Padel Club — sports-club template converted from the Framer archive project `Padel Club (copy) [hIhJtGOaMpRgO9EkLtU5]`. */
export const PADEL_CLUB_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "padel-club",
  name: "Padel Club",
  version: "0.1.0",
  description:
    "Sports-club site with a court-booking hero, ticker marquee, coaching programs, weekly schedule, membership tiers, testimonials, FAQ, CMS-driven events list and event detail page, and a visit page with a contact form.",
  tags: ["sports", "club", "booking", "editorial", "cms", "forms"],
  assetBase: "/templates/padel-club",
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      sections: ["nav", "hero", "ways", "club", "learn", "coaching", "week", "membership", "testimonials", "cta", "faqs", "footer"],
    },
    {
      id: "events",
      route: "/event",
      title: "Events",
      kind: "collection",
      collection: "events",
      sections: ["nav", "page-hero", "event-grid", "footer"],
    },
    {
      id: "event-detail",
      route: "/event/spring-doubles-open",
      title: "Event detail",
      kind: "item",
      collection: "events",
      sections: ["nav", "page-hero", "event-detail", "more-events", "cta", "footer"],
    },
    {
      id: "visit",
      route: "/visit",
      title: "Visit",
      kind: "page",
      sections: ["nav", "visit-hero", "contact", "faqs", "cta", "footer"],
    },
  ],
  nav: [
    { label: "Home", href: "/" },
    { label: "Courts", href: "/courts" },
    { label: "Coaching", href: "/coaching" },
    { label: "Coaches", href: "/coach" },
    { label: "Memberships", href: "/memberships" },
    { label: "Events", href: "/event" },
    { label: "About", href: "/about" },
    { label: "Visit", href: "/visit" },
  ],
  motion: [
    "reveal-rise",
    "reveal-up",
    "reveal-fade",
    "reveal-scale",
    "reveal-blur",
    "stagger",
    "text-split",
    "marquee",
    "circular-text",
    "counter",
    "scroll-progress",
  ],
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Padel Club (copy) [hIhJtGOaMpRgO9EkLtU5]",
    rebuilt: "framer-templates-rebuilt/padel-club",
    notes: "Converted pages: Home, Events (CMS list, 8 items), Event detail (CMS item), Visit. Motion recipes replace the Framer appear effects, tickerEffect and the Circular_Text / Ticker code components.",
  },
}