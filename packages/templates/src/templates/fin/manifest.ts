import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Fin — Fintech & web product landing template converted from `Fin (copy) [fYJFwV9HAeG34owZldEE]`. */
export const FIN_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "fin",
  name: "Fin",
  version: "0.1.0",
  description:
    "High-contrast fintech and product landing template with a framed dark-teal architectural hero, trusted logo marquee, Connected Systems infrastructure Bento, feature cards, founder spotlights, animated KPI counters, testimonials, integrations grid, and By the Numbers impact showcase.",
  tags: ["fintech", "saas", "landing", "bento", "metrics", "dark-hero"],
  category: "marketing",
  vertical: "Fintech & SaaS",
  style: "Dark Teal Precision",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/fin`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      sections: [
        "nav",
        "hero",
        "logos",
        "infrastructure",
        "features",
        "founders",
        "testimonials",
        "integrations",
        "numbers",
        "cta",
        "footer",
      ],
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
    { label: "Use Case", href: "/#infrastructure" },
    { label: "Features", href: "/#features" },
    { label: "Founders", href: "/#founders" },
    { label: "Testimonials", href: "/#testimonials" },
    { label: "Integrations", href: "/#integrations" },
  ],
  motion: [
    "reveal-rise",
    "reveal-up",
    "reveal-fade",
    "reveal-scale",
    "stagger",
    "marquee",
    "counter",
    "hover-lift",
  ],
  suggestedPreset: "fin",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Fin (copy) [fYJFwV9HAeG34owZldEE]",
    rebuilt: "framer-templates-rebuilt/fin",
    originalOwner: "Fin Framer template author",
    notice:
      "Adapted into ui-studio React sections, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, and optimized R2 CDN media; original design credited to its Framer author.",
  },
}
