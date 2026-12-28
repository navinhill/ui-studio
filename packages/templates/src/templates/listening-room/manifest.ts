import { TEMPLATE_CDN_BASE, type TemplateManifest } from "../../schema.ts"

/** Listening Room — Interactive spatial hi-fi artist & music room converted from `Listening Room - Music Template by Ali Musa (copy) [Nn4nC9qQiNx8uFWrO1LB]`. */
export const LISTENING_ROOM_MANIFEST: TemplateManifest = {
  schemaVersion: 1,
  slug: "listening-room",
  name: "Listening Room",
  version: "0.1.0",
  description:
    "Interactive spatial hi-fi room for artist Mara Solen. Features a 16:9 listening room stage with clickable hotspots (turntable, vinyl sleeve inset, lamp glow, tube amp warm tone, night window, rain, shuffle), harvested PreviewPlayer and MenuDock components, a 12-record archive with Keep/Favorite filtering, Tour Shows, Mara Solen bio & press quotes, a 6-step Template Guide, and Wrong Shelf 404.",
  tags: ["music", "audio", "artist", "interactive", "vinyl", "hi-fi", "portfolio"],
  category: "portfolio",
  vertical: "Music & Audio",
  style: "Interactive Spatial Hi-Fi",
  compatibleArchetypes: ["website"],
  defaultArchetype: "website",
  assetBase: `${TEMPLATE_CDN_BASE}/listening-room`,
  pages: [
    {
      id: "home",
      route: "/",
      title: "Listening Room",
      kind: "page",
      sections: [
        "nav",
        "room-stage",
        "player-dock",
        "records",
        "shows",
        "about-press",
        "footer",
      ],
    },
    {
      id: "guide",
      route: "/guide",
      title: "Template Guide",
      kind: "page",
      sections: ["nav", "guide-hero", "guide-steps", "footer"],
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
    { label: "Room", href: "/#room" },
    { label: "Records", href: "/#records" },
    { label: "Tour", href: "/#shows" },
    { label: "About", href: "/#about" },
    { label: "Guide", href: "/guide" },
  ],
  motion: [
    "reveal-rise",
    "reveal-up",
    "reveal-fade",
    "reveal-scale",
    "stagger",
    "hover-lift",
    "scroll-progress",
  ],
  suggestedPreset: "listening-room",
  provenance: {
    origin: "framer-archive",
    archive: "framer-templates/Listening Room - Music Template by Ali Musa (copy) [Nn4nC9qQiNx8uFWrO1LB]",
    rebuilt: "framer-templates-rebuilt/listening-room",
    originalOwner: "Ali Musa® (https://alimusa.co)",
    notice:
      "Adapted into ui-studio React sections, harvested PreviewPlayer & MenuDock components, semantic OKLCH tokens, @navin_hill/ui-studio-motion recipes, and optimized R2 CDN media; original design credited to Ali Musa® (alimusa.co).",
  },
}
