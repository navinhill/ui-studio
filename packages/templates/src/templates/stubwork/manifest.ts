import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Stubwork — Brand & Web Studio in Rotterdam (Nodd) converted from `Stubwork (copy) [Lb1lrgPyh2kK2SBkMGsJ]`. */
export const STUBWORK_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "stubwork",
  name: "Stubwork",
  version: "0.1.0",
  description:
    "Tactile ticket-grid studio template for Nodd, a brand and web studio in Rotterdam since 2014. Six pages covering an interactive TileField hero wall, CaseStack card deck, 8 job-ticket case studies with briefs, outcomes and client quotes, studio process and team directory, a live Design System specimen page, and a Void Ticket 404.",
  tags: ["agency", "studio", "branding", "rotterdam", "portfolio", "tactile", "design-system"],
  category: "agency",
  vertical: "Brand & Web Studio",
  style: "Tactile Ticket Grid",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/stubwork`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      sections: ["nav", "hero-tile-field", "intro", "metrics", "case-stack", "board-preview", "why", "services", "footer"],
    },
    {
      id: "work",
      route: "/work",
      title: "Work",
      kind: "page",
      sections: ["nav", "header", "filters", "jobs-grid", "clients", "footer"],
    },
    {
      id: "work-detail",
      route: "/work/:slug",
      title: "Job detail",
      kind: "collection",
      sections: ["nav", "ticket-header", "meta", "cover", "brief-answer", "outcomes", "gallery", "quote", "more-jobs", "footer"],
    },
    {
      id: "studio",
      route: "/studio",
      title: "Studio",
      kind: "page",
      sections: ["nav", "intro", "process", "team", "contact", "footer"],
    },
    {
      id: "design-system",
      route: "/design-system",
      title: "Design System",
      kind: "page",
      sections: ["nav", "palette", "typography", "components", "footer"],
    },
    {
      id: "not-found",
      route: "/404",
      title: "404",
      kind: "page",
      sections: ["nav", "void-ticket", "footer"],
    },
  ],
  nav: [
    { label: "Home", href: "/" },
    { label: "Work", href: "/work" },
    { label: "Studio", href: "/studio" },
    { label: "Design System", href: "/design-system" },
  ],
  motion: [
    "reveal-rise",
    "reveal-up",
    "reveal-fade",
    "stagger",
    "hover-lift",
    "scroll-progress",
  ],
  suggestedPreset: "stubwork",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Stubwork (copy) [Lb1lrgPyh2kK2SBkMGsJ]",
    rebuilt: "framer-templates-rebuilt/stubwork",
    originalOwner: "Nodd / Stubwork Framer template author",
    notice:
      "Adapted into ui-studio React sections, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, harvested CaseStack/TileField components, and optimized R2 CDN media; original design credited to its Framer author.",
  },
}
