/**
 * Pure metadata catalog of interactive components harvested from Framer archive templates.
 * Zero React/motion imports so `@navin_hill/ui-studio-templates` main entrypoint stays framework-agnostic.
 */

export interface HarvestedComponentMeta {
  slug: string
  name: string
  exports: readonly string[]
  file: string
  category: "editorial" | "media" | "navigation" | "showcase" | "surface" | "interactive" | "commerce"
  description: string
  sourceTemplate: string
  sourceFramerId: string
  originalOwner?: string
  notice: string
}

const DEFAULT_NOTICE =
  "Harvested from the Framer template archive and adapted to ui-studio semantic OKLCH tokens, motion/react, keyboard navigation, and prefers-reduced-motion."

export const HARVESTED_COMPONENTS_CATALOG: readonly HarvestedComponentMeta[] = [
  {
    slug: "interactive-book",
    name: "Interactive Book",
    exports: ["InteractiveBook"],
    file: "packages/templates/src/harvested/interactive-book.tsx",
    category: "editorial",
    description: "3D page-flip spread book with perspective turns, click and keyboard navigation, and reduced-motion support.",
    sourceTemplate: "First Apps",
    sourceFramerId: "8Xd9Lcmdfe6DnAvFgoSc",
    notice: DEFAULT_NOTICE,
  },
  {
    slug: "preview-player",
    name: "Preview Player",
    exports: ["PreviewPlayer"],
    file: "packages/templates/src/harvested/preview-player.tsx",
    category: "media",
    description: "Compact audio preview player with real HTMLAudio playback, simulated fallback timer, progress bar, and equalizer bars.",
    sourceTemplate: "Listening Room",
    sourceFramerId: "Nn4nC9qQiNx8uFWrO1LB",
    originalOwner: "Ali Musa®",
    notice: DEFAULT_NOTICE,
  },
  {
    slug: "menu-dock",
    name: "Menu Dock",
    exports: ["MenuDock"],
    file: "packages/templates/src/harvested/menu-dock.tsx",
    category: "navigation",
    description: "Floating glassmorphic dock navigation bar with spring hover lift and active-route indicator.",
    sourceTemplate: "Listening Room",
    sourceFramerId: "Nn4nC9qQiNx8uFWrO1LB",
    originalOwner: "Ali Musa®",
    notice: DEFAULT_NOTICE,
  },
  {
    slug: "case-stack",
    name: "Case Stack",
    exports: ["CaseStack"],
    file: "packages/templates/src/harvested/case-stack.tsx",
    category: "showcase",
    description: "Interactive stacked case-study card deck with spring depth layering and keyboard cycling.",
    sourceTemplate: "Stubwork",
    sourceFramerId: "Lb1lrgPyh2kK2SBkMGsJ",
    notice: DEFAULT_NOTICE,
  },
  {
    slug: "tile-field",
    name: "Tile Field",
    exports: ["TileField"],
    file: "packages/templates/src/harvested/tile-field.tsx",
    category: "surface",
    description: "Pointer-proximity lit geometric tile surface tinted with the active theme highlight token.",
    sourceTemplate: "Stubwork",
    sourceFramerId: "Lb1lrgPyh2kK2SBkMGsJ",
    notice: DEFAULT_NOTICE,
  },
  {
    slug: "terminal-window",
    name: "Terminal Window",
    exports: ["WindowFrame", "NotFoundTerminal"],
    file: "packages/templates/src/harvested/terminal-window.tsx",
    category: "interactive",
    description: "macOS-style interactive window chrome and typed-command 404 terminal with keyboard navigation.",
    sourceTemplate: "Terminal",
    sourceFramerId: "O9GOA9fUZbkvlXCr9aRQ",
    notice: DEFAULT_NOTICE,
  },
  {
    slug: "store-cart-gallery",
    name: "Storefront Hero Gallery & Cart Drawer",
    exports: ["HeroGallery", "StoreCartDrawer"],
    file: "packages/templates/src/harvested/store-cart-gallery.tsx",
    category: "commerce",
    description: "Editorial multi-slide storefront hero gallery paired with an inline or overlay cart drawer and quantity steppers.",
    sourceTemplate: "Kalmo",
    sourceFramerId: "tTlSDQSfEmnlWzwDmVAy",
    notice: DEFAULT_NOTICE,
  },
  {
    slug: "section-video",
    name: "Section Video",
    exports: ["SectionVideo"],
    file: "packages/templates/src/harvested/section-video.tsx",
    category: "media",
    description: "Cover-fitted section video player with floating play/pause trigger, poster cover, and graceful playback fallback.",
    sourceTemplate: "Dentao",
    sourceFramerId: "juC8RFNbRtoXGuTMdS5B",
    notice: DEFAULT_NOTICE,
  },
]
