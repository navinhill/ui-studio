import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Mucho — Mexican street-food restaurant template converted from `Mucho Mexican Restaurant Template (copy) [BXIrmW0XFmvS1RLkDhdf]`. */
export const MUCHO_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "mucho",
  name: "Mucho",
  version: "0.1.0",
  description:
    "Bold Mexican street-food restaurant template with a vibrant agave-highlight hero, taco platter photography, marquee ticker, About story, interactive 5-tab menu (Tacos, Burritos, Quesadillas, Nachos, Drinks), 4 Cape Town locations, Taco Tuesday feature band, FAQ accordion, Instagram strip, full Privacy & Terms legal pages, and 404.",
  tags: ["restaurant", "food", "hospitality", "street-food", "menu", "tacos"],
  category: "hospitality",
  vertical: "Food & Beverage",
  style: "Bold Editorial Street",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/mucho`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      sections: [
        "nav",
        "hero",
        "ticker",
        "about",
        "menu",
        "locations",
        "taco-tuesday",
        "faq",
        "social",
        "footer",
      ],
    },
    {
      id: "privacy",
      route: "/legal/privacy-policy",
      title: "Privacy Policy",
      kind: "page",
      sections: ["nav", "legal-header", "legal-body", "footer"],
    },
    {
      id: "terms",
      route: "/legal/terms-and-conditions",
      title: "Terms & Conditions",
      kind: "page",
      sections: ["nav", "legal-header", "legal-body", "footer"],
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
    { label: "About", href: "/#about" },
    { label: "Menu", href: "/#menu" },
    { label: "Locations", href: "/#locations" },
    { label: "FAQ", href: "/#faq" },
  ],
  motion: [
    "reveal-rise",
    "reveal-up",
    "reveal-fade",
    "reveal-scale",
    "stagger",
    "marquee",
    "hover-lift",
    "scroll-progress",
  ],
  suggestedPreset: "mucho",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Mucho Mexican Restaurant Template (copy) [BXIrmW0XFmvS1RLkDhdf]",
    rebuilt: "framer-templates-rebuilt/mucho",
    originalOwner: "NWL Designs",
    notice:
      "Adapted into ui-studio React sections, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, and optimized R2 CDN media; original design credited to NWL Designs.",
  },
}
