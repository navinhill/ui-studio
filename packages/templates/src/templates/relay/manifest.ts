import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Relay — SaaS landing page converted from the Framer archive project `Relay - SaaS Landing Page (copy) [FqIANqjLkAUIvxWRApdY]`. */
export const RELAY_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "relay",
  name: "Relay",
  version: "0.1.0",
  description:
    "One-page SaaS landing template for a project-management workspace: split hero with an interactive Board / List / Timeline product preview, pastel value cards, three feature spotlights with product mockups, workflow tiles, three pricing tiers, an accessible FAQ accordion, closing CTA and a standalone 404.",
  tags: ["saas", "product", "landing", "onepage", "pricing", "faq", "interactive"],
  category: "marketing",
  vertical: "Productivity SaaS",
  style: "Playful Pastel SaaS",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/relay`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      sections: ["nav", "hero", "value", "features", "integrations", "pricing", "faq", "cta", "footer"],
    },
    {
      id: "not-found",
      route: "/404",
      title: "404",
      kind: "page",
      sections: ["not-found"],
    },
  ],
  nav: [
    { label: "Product", href: "#product" },
    { label: "Features", href: "#features" },
    { label: "Pricing", href: "#pricing" },
    { label: "FAQ", href: "#faq" },
  ],
  motion: ["scroll-progress", "reveal-rise", "reveal-up", "reveal-left", "stagger", "text-split", "counter"],
  suggestedPreset: "relay-saas",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Relay - SaaS Landing Page (copy) [FqIANqjLkAUIvxWRApdY]",
    rebuilt: "framer-templates-rebuilt/relay",
    originalOwner: "Relay Framer template author",
    notice: "Adapted into ui-studio React sections, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, and optimized R2 CDN media; original design credited to its Framer author.",
    notes:
      "All 2 source routes (Home / and 404 /404) are covered as static pages. The archive has no TSX code components: its two interactions are canvas components — FAQ Accordion (4 Question/Answer instances) and Workspace Preview / Interactive (Board / List / Timeline variants) — re-implemented as an accessible accordion and a keyboard-operable tabbed preview. Framer appear effects (onMount hero entrances, onInView section reveals, x-slide timeline bars) map to reveal-rise, reveal-up, reveal-left, stagger and text-split; the 72% health metric animates with counter and ScrollProgress is added as the reading indicator. Corner radii, which the static rebuild drops, were restored from the archive tree. Palette is tokenised for the suggested relay-saas preset: ink primary/ink buttons (nav, featured plan, closing CTA, 404), acid-lime highlight for the hero frame, the hero 'See plans' button, accent dots/badges and the closing callout, pale-lime secondary for value/featured/404 surfaces, sky/peach/blush chart pastels for value cards, feature panels, chips and timeline bars, and neutral muted bands for the features and pricing sections; dark mode keeps pastel chart surfaces and switches pale-lime bars/active states to the highlight token. The four archive assets are OG image, favicon and the design page's desktop/mobile preview screenshots; the live page renders no photography, so they are stored as common.* meta media.",
  },
}
