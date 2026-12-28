import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Amber — Minimal Videography & Film Studio template converted from `Amber - Minimal Videography Template (copy) [cOK3hwbTdQ7xEprJ8zfo]`. */
export const AMBER_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "amber",
  name: "Amber",
  version: "0.1.0",
  description:
    "Minimal cinematic videography and film studio template for Amber Films in Los Angeles. Six pages covering a widescreen hero reel, studio manifesto and services index, filterable 9-film archive, individual film detail pages with full production credits, studio story with awards, selected clients and team portraits, interactive inquiry form and FAQ accordion, and 404.",
  tags: ["film", "videography", "cinematography", "portfolio", "minimal", "studio", "editorial"],
  category: "portfolio",
  vertical: "Film & Videography",
  style: "Minimal Cinematic",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/amber`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      sections: ["nav", "hero", "manifesto", "featured-films", "services", "cta", "footer"],
    },
    {
      id: "projects",
      route: "/projects",
      title: "Projects",
      kind: "page",
      sections: ["nav", "header", "filters", "grid", "footer"],
    },
    {
      id: "project-detail",
      route: "/projects/:slug",
      title: "Film detail",
      kind: "collection",
      sections: ["nav", "hero", "meta", "overview", "stills", "credits", "more-projects", "footer"],
    },
    {
      id: "about",
      route: "/about",
      title: "About",
      kind: "page",
      sections: ["nav", "hero", "story", "stats", "awards", "clients", "team", "footer"],
    },
    {
      id: "contact",
      route: "/contact",
      title: "Contact",
      kind: "page",
      sections: ["nav", "header", "details", "form", "faq", "footer"],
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
    { label: "Home", href: "/" },
    { label: "Projects", href: "/projects" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ],
  motion: [
    "reveal-rise",
    "reveal-up",
    "reveal-fade",
    "stagger",
    "image-curtain",
    "parallax",
    "hover-lift",
    "scroll-progress",
  ],
  suggestedPreset: "amber",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Amber - Minimal Videography Template (copy) [cOK3hwbTdQ7xEprJ8zfo]",
    rebuilt: "framer-templates-rebuilt/amber",
    originalOwner: "Thaer (Amber Framer template)",
    notice:
      "Adapted into ui-studio React sections, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, and optimized R2 CDN media; original design credited to its Framer author.",
  },
}
