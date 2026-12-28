import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Forma — Editorial minimal UX/UI designer portfolio converted from `forma`. */
export const FORMA_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "forma",
  name: "Forma",
  version: "0.1.0",
  description:
    "Editorial minimal UX/UI designer portfolio for Alex Morgan. Four pages covering an asymmetric Swiss hero, scrolling capabilities marquee, experience timeline, filterable six-project work archive with tokenized product UI diagrams, full six-step UX case study detail pages across all six projects, portrait-led about section, and 404.",
  tags: ["portfolio", "ux", "product-design", "minimal", "editorial", "case-studies"],
  category: "portfolio",
  vertical: "UX / Product Design",
  style: "Editorial Minimal Grid",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/forma`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      sections: [
        "nav",
        "hero",
        "marquee",
        "experience",
        "selected-work",
        "about",
        "contact",
        "footer",
      ],
    },
    {
      id: "work",
      route: "/work",
      title: "Work",
      kind: "collection",
      collection: "works",
      sections: ["nav", "work-header", "work-grid", "footer"],
    },
    {
      id: "work-detail",
      route: "/work/:slug",
      title: "Case Study",
      kind: "item",
      collection: "works",
      sections: ["nav", "case-hero", "overview", "research", "process", "reflection", "case-nav", "footer"],
    },
    {
      id: "not-found",
      route: "/404",
      title: "404",
      kind: "page",
      sections: ["nav", "not-found", "footer"],
    },
  ],
  nav: [
    { label: "Work", href: "/work" },
    { label: "Experience", href: "/#experience" },
    { label: "About", href: "/#about" },
    { label: "Contact", href: "/#contact" },
  ],
  motion: [
    "reveal-up",
    "reveal-fade",
    "stagger",
    "hover-lift",
    "marquee",
    "scroll-progress",
  ],
  suggestedPreset: "forma",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/forma",
    rebuilt: "framer-templates-rebuilt/forma",
    originalOwner: "Forma Framer template author (Alex Morgan)",
    notice:
      "Adapted into ui-studio React sections, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, tokenized product UI diagrams, and R2 CDN media; original design credited to its Framer author.",
  },
}
