/**
 * Motion catalogue for ui-studio — the curated, audited vocabulary every template and block references by id.
 *
 * Provenance: `.agents/skills/framer-import/scripts/motion-audit.mjs` scanned the 57-project Framer archive
 * (12,131 appear effects, 1,979 hover effects, 1,274 text effects, 519 tap effects, 460 loops, 145 tickers,
 * 94 flow effects, 52 code components). The tokens and recipes below mirror the dominant signatures found there.
 */

export const MOTION_EASINGS = {
  /** cubic-bezier(0.16, 1, 0.3, 1) — Framer's default reveal curve (Hive-style sites). */
  outExpo: { css: "cubic-bezier(0.16, 1, 0.3, 1)", framer: [0.16, 1, 0.3, 1] as const, label: "Out Expo" },
  /** cubic-bezier(0.22, 1, 0.36, 1) — the most frequent reveal curve in the archive (y+16/24/40, 0.9s). */
  outQuint: { css: "cubic-bezier(0.22, 1, 0.36, 1)", framer: [0.22, 1, 0.36, 1] as const, label: "Out Quint" },
  /** cubic-bezier(0.2, 0.85, 0.28, 1) — hover micro-interactions. */
  outQuad: { css: "cubic-bezier(0.2, 0.85, 0.28, 1)", framer: [0.2, 0.85, 0.28, 1] as const, label: "Out Quad" },
  /** cubic-bezier(0.2, 0, 0, 1) — standard UI transitions. */
  standard: { css: "cubic-bezier(0.2, 0, 0, 1)", framer: [0.2, 0, 0, 1] as const, label: "Standard" },
  /** cubic-bezier(0.44, 0, 0.56, 1) — in-out. */
  inOut: { css: "cubic-bezier(0.44, 0, 0.56, 1)", framer: [0.44, 0, 0.56, 1] as const, label: "In Out" },
  /** cubic-bezier(0.45, 0, 0.55, 1) — mirror/loop floating. */
  inOutSine: { css: "cubic-bezier(0.45, 0, 0.55, 1)", framer: [0.45, 0, 0.55, 1] as const, label: "In Out Sine" },
} as const

export type MotionEasingId = keyof typeof MOTION_EASINGS

/** Duration scale in milliseconds. */
export const MOTION_DURATIONS = {
  instant: 120,
  quick: 200,
  fast: 300,
  base: 450,
  slow: 700,
  slower: 900,
  reveal: 1200,
  cinema: 1500,
} as const

export type MotionDurationId = keyof typeof MOTION_DURATIONS

/** Reveal distances in pixels (audit: y 16 / 18 / 20 / 24 / 40). */
export const MOTION_DISTANCES = { xs: 8, sm: 16, md: 20, lg: 24, xl: 40 } as const

/** Stagger steps in milliseconds (audit: text-effect delays 0.08s–0.12s). */
export const MOTION_STAGGERS = { tight: 40, base: 80, loose: 120, wide: 160 } as const

export const MOTION_CATEGORIES = ["reveal", "text", "marquee", "scroll", "indicator", "ambient", "transition", "interaction"] as const
export type MotionCategory = (typeof MOTION_CATEGORIES)[number]

export interface MotionRecipe {
  id: string
  name: string
  category: MotionCategory
  /** What starts the motion. */
  trigger: "inView" | "mount" | "hover" | "scroll" | "always"
  /** The component in `@navin_hill/ui-studio-motion/react` that implements it. */
  component: "Reveal" | "Stagger" | "TextReveal" | "Marquee" | "CircularText" | "Counter" | "ScrollProgress" | "Parallax" | "Float" | "Grain" | "PixelWipe" | "Handwriting" | "ImageCurtain" | "HoverLift"
  /** Short description of the movement. */
  summary: string
  /** Where the recipe comes from. */
  provenance: string
  /** Default parameters (seconds for durations, pixels for distances). */
  defaults: Record<string, string | number | boolean>
}

export const MOTION_RECIPES: readonly MotionRecipe[] = [
  {
    id: "reveal-up", name: "Reveal up", category: "reveal", trigger: "inView", component: "Reveal",
    summary: "Fade in while rising 20px. The archive's default reveal (7,681 onInView appear effects).",
    provenance: "Framer appearEffect onInView: opacity 0, y +16…40, tween 0.9s cubic-bezier(0.22,1,0.36,1)",
    defaults: { distance: 20, duration: 0.9, easing: "outQuint", delay: 0 },
  },
  {
    id: "reveal-fade", name: "Reveal fade", category: "reveal", trigger: "inView", component: "Reveal",
    summary: "Opacity only.", provenance: "Framer appearEffect onInView: opacity 0 (602 nodes)", defaults: { duration: 0.7, easing: "outQuint" },
  },
  {
    id: "reveal-scale", name: "Reveal scale", category: "reveal", trigger: "inView", component: "Reveal",
    summary: "Fade in while scaling up from 0.94.", provenance: "Framer appearEffect onInView: opacity 0, scale < 1 (479 nodes)", defaults: { scale: 0.94, duration: 0.8, easing: "outQuint" },
  },
  {
    id: "reveal-left", name: "Reveal from left", category: "reveal", trigger: "inView", component: "Reveal",
    summary: "Fade in while sliding in from the left.", provenance: "Framer appearEffect onInView: opacity 0, x ±24 (484 nodes)", defaults: { distance: 24, duration: 0.8, easing: "outQuint" },
  },
  {
    id: "reveal-right", name: "Reveal from right", category: "reveal", trigger: "inView", component: "Reveal",
    summary: "Fade in while sliding in from the right.", provenance: "Framer appearEffect onInView: opacity 0, x ±24 (484 nodes)", defaults: { distance: 24, duration: 0.8, easing: "outQuint" },
  },
  {
    id: "reveal-blur", name: "Reveal blur", category: "reveal", trigger: "inView", component: "Reveal",
    summary: "Fade + rise + blur-out. Dominant word-level effect in editorial templates.",
    provenance: "Framer textEffect onInView word: opacity 0, y 18, blur 10px, tween 1s cubic-bezier(0.22,1,0.36,1) (138 nodes)",
    defaults: { distance: 16, blur: 10, duration: 1, easing: "outQuint" },
  },
  {
    id: "reveal-rise", name: "Entrance rise", category: "reveal", trigger: "mount", component: "Reveal",
    summary: "On-mount fade + rise on a soft spring — hero titles, buttons, nav.",
    provenance: "Framer appearEffect onMount: opacity 0, y +20, spring 1.5s bounce 0 (525 nodes; Padel Club hero uses this with 0.3–0.4s delays)",
    defaults: { distance: 20, duration: 1.5, bounce: 0, delay: 0.3 },
  },
  {
    id: "stagger", name: "Stagger children", category: "reveal", trigger: "inView", component: "Stagger",
    summary: "Container that reveals its children in sequence.", provenance: "Framer appearEffect stagger + textEffect delay 0.08s (Hive, Morrow)", defaults: { stagger: 0.08, delay: 0 },
  },
  {
    id: "text-split", name: "Split text reveal", category: "text", trigger: "inView", component: "TextReveal",
    summary: "Reveal copy word-by-word, line-by-line or character-by-character.",
    provenance: "Framer textEffect tokenization word/line/element (1,274 nodes; 184× word opacity 0 y 10 blur 4 spring 1s)",
    defaults: { by: "word", y: 14, blur: 6, stagger: 0.06, duration: 0.7, easing: "outQuint" },
  },
  {
    id: "marquee", name: "Marquee / ticker", category: "marquee", trigger: "always", component: "Marquee",
    summary: "Seamless infinite horizontal ticker that eases to a stop on hover.",
    provenance: "Framer tickerEffect (145 nodes; velocity 40–50 px/s dominant) + code component Ticker (Padel Club)",
    defaults: { speed: 45, direction: "left", pauseOnHover: true, gap: 32 },
  },
  {
    id: "circular-text", name: "Circular text", category: "marquee", trigger: "always", component: "CircularText",
    summary: "Text on a circle that spins and eases to a stop on hover.",
    provenance: "Padel Club code component Circular_Text.tsx (6 instances; loop rotate 360 also appears 98× in the archive)", defaults: { repeat: 2, duration: 18, direction: "clockwise", pauseOnHover: true },
  },
  {
    id: "counter", name: "Count up", category: "text", trigger: "inView", component: "Counter",
    summary: "Animated number that counts up when scrolled into view.",
    provenance: "Archive code components CountUp (30) + Counter (42)", defaults: { duration: 1.6, easing: "outExpo" },
  },
  {
    id: "scroll-progress", name: "Scroll progress", category: "scroll", trigger: "scroll", component: "ScrollProgress",
    summary: "Reading-progress bar driven by page scroll.",
    provenance: "Archive code components ReadingProgress (6) + ScrollReveal (9)", defaults: {},
  },
  {
    id: "scroll-parallax", name: "Parallax", category: "scroll", trigger: "scroll", component: "Parallax",
    summary: "Element drifts at a different speed than the scroll.",
    provenance: "Archive code components ParallaxMedia (24) + FotoParallax (21)", defaults: { speed: 0.2 },
  },
  {
    id: "float", name: "Ambient float", category: "ambient", trigger: "always", component: "Float",
    summary: "Gentle looping drift (mirror loop) for decorative cards, badges and orbs.",
    provenance: "Framer loopEffect mirror: y -8px, tween 2.4s cubic-bezier(0.45,0,0.55,1) (18 nodes; 460 loop effects total)",
    defaults: { amplitude: 8, duration: 2.4, rotate: 0 },
  },
  {
    id: "grain", name: "Ambient grain", category: "ambient", trigger: "always", component: "Grain",
    summary: "Animated film-grain overlay drawn from cycling noise tiles — never blocks pointer events.",
    provenance: "Morph code component GrainOverlay + archive code components Grain (103) + Grana (33)",
    defaults: { opacity: 0.05, density: 0.14, fps: 12, scale: 1.4, frames: 6, blend: "multiply" },
  },
  {
    id: "pixel-wipe", name: "Pixel wipe", category: "transition", trigger: "always", component: "PixelWipe",
    summary: "Full-viewport pixel-cell curtain that covers bottom-to-top, then clears after navigation.",
    provenance: "Morph code component PixelWipe (page transitions); archive Pixel* family (PixelCycler, PixelFill, PixelNavLink)",
    defaults: { cols: 14, spread: 0.6, hold: 0.05 },
  },
  {
    id: "handwriting", name: "Handwriting stroke", category: "reveal", trigger: "inView", component: "Handwriting",
    summary: "SVG path stroke-draw reveal that writes a signature, flourish or wordmark in view.",
    provenance: "Wedding archive code component Handwriting.tsx (SVG pathLength stroke reveal)",
    defaults: { duration: 1.4, strokeWidth: 2, easing: "outQuint" },
  },
  {
    id: "image-curtain", name: "Image curtain", category: "reveal", trigger: "inView", component: "ImageCurtain",
    summary: "Masked wipe curtain that unveils media smoothly on scroll.",
    provenance: "Alba ScrollReveal + archive TwoStyleReveal (53), Ritaglio (27), PhotoCurtain (15)",
    defaults: { direction: "up", duration: 0.85, easing: "outExpo" },
  },
  {
    id: "hover-lift", name: "Hover lift", category: "interaction", trigger: "hover", component: "HoverLift",
    summary: "Subtle elevation and scale micro-interaction on pointer hover and tap.",
    provenance: "Framer hoverEffect (1,979 nodes) + tapEffect (519 nodes) archive audit",
    defaults: { y: -4, scale: 1.01, duration: 0.24, easing: "outQuad" },
  },
] as const

export const MOTION_RECIPE_IDS = [
  "reveal-up", "reveal-fade", "reveal-scale", "reveal-left", "reveal-right", "reveal-blur", "reveal-rise",
  "stagger", "text-split", "marquee", "circular-text", "counter", "scroll-progress", "scroll-parallax",
  "float", "grain", "pixel-wipe", "handwriting", "image-curtain", "hover-lift",
] as const

export type MotionRecipeId = (typeof MOTION_RECIPE_IDS)[number]

export function getMotionRecipe(id: string): MotionRecipe | undefined {
  return MOTION_RECIPES.find((recipe) => recipe.id === id)
}

export function isMotionRecipeId(value: unknown): value is MotionRecipeId {
  return typeof value === "string" && (MOTION_RECIPE_IDS as readonly string[]).includes(value)
}