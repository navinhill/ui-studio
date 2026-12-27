# Motion catalogue — `@navin_hill/ui-studio-motion`

The curated vocabulary lives in `packages/motion`:
`src/catalog.ts` (tokens + recipe metadata), `src/css.ts` (CSS custom properties + zero-JS `[data-motion]` utilities), `src/react.tsx` (React components). Templates reference recipe **ids** and import components from `@navin_hill/ui-studio-motion/react` — never hand-written keyframes.

## What the archive taught us (57 projects, `motion-audit.mjs`)

| Signal | Nodes | Dominant shape |
|---|---|---|
| `appearEffect` | 12,131 | `onInView` 7,681× reveal-up… · `onMount` 1,466× entrance-rise · top: opacity 0 + y 20 spring 1.5s bounce 0 (525), y 16 tween 0.5s [0.16,1,0.3,1] (495), y 16/24/40 tween 0.9s [0.22,1,0.36,1] (415/412/276), onMount y 16 tween 0.8s (231) |
| `textEffect` | 1,274 | word: opacity 0 y 10 blur 4 spring 1s bounce 0 (184) · word y 18 blur 10 tween 1s [0.22,1,0.36,1] (138) · element y 14 blur 6 tween 0.6s (78) · line delay 0.08s y 40 tween 0.7s [0.16,1,0.3,1] (75) |
| `hoverEffect` | 1,979 | opacity 0.85 x 3 tween 0.24s [0.2,0.85,0.28,1] (129) · scale 1.05–1.1 · rotate 3deg |
| `tapEffect` | 519 | small scale/opacity presses |
| `tickerEffect` | 145 | velocity 40–60 px/s dominant, reverse variant |
| `loopEffect` | 460 | rotate 360 98× · float y -8 mirror 2.4s [0.45,0,0.55,1] 18× |
| `flowEffect` | 94 | staggered flow loops |
| Code components | 52 names | Grain 103, Step In 102, PaperEdge 90, Bead Touch 75, TwoStyleReveal 53, DitherBG 45, Counter 42, CountUp 30, ParallaxMedia 24, GlassStory 19, ScrollWordRoll 6, ReadingProgress 6, … |

## Tokens (`catalog.ts`)

- Easings: `outExpo` [0.16,1,0.3,1] · `outQuint` [0.22,1,0.36,1] · `outQuad` [0.2,0.85,0.28,1] · `standard` [0.2,0,0,1] · `inOut` [0.44,0,0.56,1] · `inOutSine` [0.45,0,0.55,1]
- Durations (ms): instant 120, quick 200, fast 300, base 450, slow 700, slower 900, reveal 1200, cinema 1500
- Distances (px): xs 8, sm 16, md 20, lg 24, xl 40 — Staggers (ms): tight 40, base 80, loose 120, wide 160

## Recipes → components

| Recipe id | Component (props) | Framer source mapping |
|---|---|---|
| `reveal-up` | `<Reveal variant="up" distance={20} duration={0.9} easing="outQuint" />` | appearEffect onInView opacity 0 + y 16–40, tween 0.9s outQuint |
| `reveal-fade` | `<Reveal variant="fade" />` | appearEffect onInView opacity only |
| `reveal-scale` | `<Reveal variant="scale" scale={0.94} />` | appearEffect onInView opacity 0 + scale < 1 |
| `reveal-left` / `reveal-right` | `<Reveal variant="left" distance={24} />` | appearEffect onInView opacity 0 + x ±24 |
| `reveal-blur` | `<Reveal variant="blur" distance={16} blur={10} />` (blur is fixed 10px; TextReveal takes `blur`) | textEffect word opacity 0 y 18 blur 10 tween 1s outQuint |
| `reveal-rise` | `<Reveal variant="rise" delay={0.3} />` (spring 1.5s bounce 0) | appearEffect onMount opacity 0 y 20 spring 1.5s bounce 0 |
| `stagger` | `<Stagger stagger={0.08} delay={0}> <StaggerItem variant="up" />…` | appearEffect stagger + textEffect delay |
| `text-split` | `<TextReveal text by="word|char|line" y={14} blur={6} stagger={0.06} duration={0.7} easing="outQuint" />` | textEffect (word/line/element tokens) |
| `marquee` | `<Marquee speed={45} direction="left|right" gap={32} pauseOnHover>` | tickerEffect velocity/direction + Padel `Ticker.tsx` |
| `circular-text` | `<CircularText text repeat duration direction pauseOnHover easeTime fontSize fontWeight color>` | Padel `Circular_Text.tsx`; loop rotate 360 |
| `counter` | `<Counter value prefix suffix decimals duration easing />` | `CountUp` / `Counter` code components |
| `scroll-progress` | `<ScrollProgress />` | `ReadingProgress` code components |
| `scroll-parallax` | `<Parallax speed={0.2}>` | `ParallaxMedia` / `FotoParallax` code components |
| `float` | `<Float amplitude={8} duration={2.4} rotate={0}>` (mirrored loop, one leg = duration) | loopEffect mirror y -8 tween 2.4s in-out-sine ×18 |
| `grain` | `<Grain opacity={0.05} density={0.14} fps={12} scale={1.4} frames={6} blend="multiply" fixed?>` (canvas noise overlay, static frame under reduced motion) | Morph `GrainOverlay`; archive `Grain` ×103 + `Grana` ×33 |
| `pixel-wipe` | `<PixelWipe active={covering} color="var(--highlight)" cols={14} spread={0.6} hold={0.05} onCovered={…} onCleared={…}>` (controlled full-viewport cover/clear) | Morph `PixelWipe`; archive Pixel* family |

All components are `"use client"`, import from `motion/react`, and return plain markup (or a static frame / no overlay) when `useReducedMotion()` is true. Zero-JS CSS in `motionUtilitiesCss()` covers `[data-motion="reveal-up|reveal-fade|reveal-scale|reveal-blur|reveal-left|reveal-right"]`, `[data-loop="float"]` and `[data-grain]`.

## Using motion in a template

- Reveal on-view content with `<Reveal>`, lists/grids with `<Stagger>` + `<StaggerItem>`, hero entrances with `<Reveal variant="rise" delay={0.05…0.4}>`, big statements with `<TextReveal by="word">`.
- Every template's manifest lists the recipe ids it uses in `motion: [...]`.
- Keep motion purposeful: one entrance per block, delays ≤ 0.5s, stagger 0.04–0.09s.

## Adding a recipe (only when the audit shows a recurring gap)

1. Add the recipe to `MOTION_RECIPES` + `MOTION_RECIPE_IDS` in `packages/motion/src/catalog.ts` (id, component, trigger, summary, provenance, defaults; add the component name to `MotionRecipe["component"]` and, if new, the category to `MOTION_CATEGORIES`) and document it in `packages/motion/README.md` and here.
2. Implement it in `packages/motion/src/react.tsx` (honour `useReducedMotion()`), export it.
3. Add tests if the recipe changes token/CSS output; run `pnpm --filter @navin_hill/ui-studio-motion test typecheck build`.
4. If it must emit zero-JS CSS, add it to `motionUtilitiesCss()` in `src/css.ts`.
5. `pnpm build:registry` — the `motion-library` registry item is generated from `packages/motion/src/react.tsx`.

## Builder note

`packages/builder` keeps its own coarse `MOTION_PRESETS` (`none | fade-up | scale-in | slide-in`) for the Visual Builder's static HTML/TSX exporters. When extending them, map them to these recipe ids instead of inventing new curves.