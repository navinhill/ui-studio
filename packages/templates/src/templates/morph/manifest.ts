import type { TemplateManifest } from "../../schema.ts"

const NAV = [
  { label: "About", href: "/about" },
  { label: "Work", href: "/work" },
  { label: "Contact", href: "/contact" },
]

/** Morph — designer portfolio converted from the Framer archive project `Morph (copy) [zivT082eYliiZYNDFE6s]`. */
export const MORPH_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "morph",
  name: "Morph",
  version: "0.1.0",
  description:
    "Pixel-and-glass designer portfolio: live clock hero, scroll-rolling statements, a sticky project cycler, quote and switch sections, CMS case studies with seven editorial chapters, a long-form template guide, contact page, 404, pixel stair footer with marquee, sticker pile and page-transition wipe.",
  tags: ["portfolio", "designer", "studio", "editorial", "cms", "long-form"],
  assetBase: "/templates/morph",
  pages: [
    {
      id: "home",
      route: "/",
      title: "Home",
      kind: "page",
      description: "Hero clock, statement, sticky selected-work cycler, manifesto and control sections.",
      sections: ["nav", "hero", "about-statement", "selected-work", "manifesto", "control", "footer"],
    },
    {
      id: "work",
      route: "/work",
      title: "Work",
      kind: "collection",
      collection: "work",
      description: "CMS work collection: project grid with a “yours next” card, sticky project cycler and process steps.",
      sections: ["nav", "hero", "project-grid", "project-cycler", "process", "footer"],
    },
    {
      id: "work-detail",
      route: "/work/:slug",
      title: "Work detail",
      kind: "item",
      collection: "work",
      description: "Case study with cover and facts, then seven chapters: problem and goal, process, wireframes, workshops, final design, results and learnings.",
      sections: ["nav", "hero", "cover-facts", "problem-goal", "process", "wireframes", "workshops", "final-design", "results", "learnings", "project-nav", "footer"],
    },
    {
      id: "about",
      route: "/about",
      title: "About",
      kind: "page",
      description: "Intro statement, four design principles, experience path and toolkit.",
      sections: ["nav", "hero", "intro", "principles", "experience", "toolkit", "footer"],
    },
    {
      id: "guide",
      route: "/guide",
      title: "Guide",
      kind: "page",
      description: "Long-form template guide with eight numbered chapters: start here, colours and dark mode, fonts, CMS projects, glass objects, effects, navigation and support.",
      sections: ["nav", "hero", "chapters", "footer"],
    },
    {
      id: "contact",
      route: "/contact",
      title: "Contact",
      kind: "page",
      description: "Contact hero, direct email and social links, and three cards describing a good brief.",
      sections: ["nav", "hero", "reach", "brief", "footer"],
    },
    {
      id: "not-found",
      route: "/404",
      title: "404",
      kind: "page",
      description: "Lost click: 404 message with links home and to the work.",
      sections: ["nav", "not-found", "footer"],
    },
  ],
  nav: NAV,
  motion: [
    "reveal-rise",
    "reveal-up",
    "reveal-fade",
    "reveal-scale",
    "reveal-blur",
    "stagger",
    "text-split",
    "marquee",
    "counter",
    "scroll-parallax",
    "float",
    "grain",
    "pixel-wipe",
    "scroll-progress",
  ],
  suggestedPreset: "morph",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Morph (copy) [zivT082eYliiZYNDFE6s]",
    rebuilt: "framer-templates-rebuilt/morph",
    notes:
      "All 10 source routes covered by 7 template pages: Home, Work (CMS collection list), Work detail (CMS item, 4 case studies), About, Guide, Contact and 404. Copy, facts, results, process, captions and media come from the archive tree and the Work collection. Motion recipes replace the Framer appear effects and the 16 TSX code components (GrainOverlay → grain, PixelWipe → pixel-wipe, PixelStairEdge / PixelCycler / PixelHoverTrail / ScrollWordRoll / LiveClockTicker / PixelNavLink → token sections with Reveal, Stagger, TextReveal, Marquee, Counter and Parallax, GravityPlayground → static sticker pile, GlassStory → decorative glass shapes, PixelLoader / CursorDot / SmoothScroll / ThemeToggle / BackToTop → host-level or omitted).",
  },
}
