import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Terminal — macOS desktop & terminal designer-founder portfolio converted from `Terminal (copy) [O9GOA9fUZbkvlXCr9aRQ]`. */
export const TERMINAL_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "terminal",
  name: "Terminal",
  version: "0.1.0",
  description:
    "Minimal macOS desktop and terminal portfolio for designer-founder Zac Nielson. Four pages spanning an interactive Finder-style workspace window with project dossiers, photography contact sheet, career eras, brand partners, a Writing Desk essay index, full long-form CMS essay reader across four essays, and an interactive typed 404 shell.",
  tags: ["portfolio", "developer", "founder", "desktop", "terminal", "writing", "macos"],
  category: "portfolio",
  vertical: "Developer & Founder",
  style: "Desktop Terminal OS",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/terminal`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Desktop",
      kind: "page",
      sections: [
        "menubar",
        "desktop-window",
        "projects",
        "writing-preview",
        "photography",
        "history",
        "partners",
        "footer",
      ],
    },
    {
      id: "writing",
      route: "/writing",
      title: "Writing",
      kind: "collection",
      collection: "articles",
      sections: ["menubar", "writing-desk", "article-list", "footer"],
    },
    {
      id: "article",
      route: "/writing/:slug",
      title: "Article",
      kind: "item",
      collection: "articles",
      sections: ["menubar", "article-window", "article-nav", "footer"],
    },
    {
      id: "not-found",
      route: "/404",
      title: "404",
      kind: "page",
      sections: ["menubar", "not-found-terminal", "footer"],
    },
  ],
  nav: [
    { label: "Desktop", href: "/" },
    { label: "Work", href: "/#work" },
    { label: "Writing", href: "/writing" },
    { label: "History", href: "/#history" },
    { label: "Contact", href: "/#contact" },
  ],
  motion: [
    "reveal-up",
    "reveal-fade",
    "stagger",
    "hover-lift",
    "scroll-progress",
  ],
  suggestedPreset: "terminal",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Terminal (copy) [O9GOA9fUZbkvlXCr9aRQ]",
    rebuilt: "framer-templates-rebuilt/terminal",
    originalOwner: "Zac Nielson (Zachery Nielson)",
    notice:
      "Adapted into ui-studio React sections, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, harvested WindowFrame & NotFoundTerminal primitives, and R2 CDN media; original design credited to its Framer author.",
  },
}
