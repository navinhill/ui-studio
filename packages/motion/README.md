# @navin_hill/ui-studio-motion

Curated motion library for ui-studio. It holds the vocabulary that templates, blocks, and the Builder reference by id — grown from a 57-project Framer archive audit (run by `.agents/skills/framer-import/scripts/motion-audit.mjs`; worked per-template audits live in `.agents/skills/framer-import/examples/`) and the existing `motion-primitives` / `motion-ui-effects` showcases.

- **Pure entry** `@navin_hill/ui-studio-motion` — tokens, recipe catalogue, CSS emitter (no React, no DOM).
- **React entry** `@navin_hill/ui-studio-motion/react` — components built on `motion/react` (the `motion` package), all honouring `prefers-reduced-motion` (they render plain markup when motion is reduced).

## Tokens

| Group | Values |
|---|---|
| Easings | `outExpo` 0.16,1,0.3,1 · `outQuint` 0.22,1,0.36,1 · `outQuad` 0.2,0.85,0.28,1 · `standard` 0.2,0,0,1 · `inOut` 0.44,0,0.56,1 · `inOutSine` 0.45,0,0.55,1 |
| Durations (ms) | `instant` 120 · `quick` 200 · `fast` 300 · `base` 450 · `slow` 700 · `slower` 900 · `reveal` 1200 · `cinema` 1500 |
| Distances (px) | `xs` 8 · `sm` 16 · `md` 20 · `lg` 24 · `xl` 40 |
| Staggers (ms) | `tight` 40 · `base` 80 · `loose` 120 · `wide` 160 |

`motionTokensCss()` emits `--motion-duration-*`, `--motion-ease-*`, `--motion-stagger`, `--motion-distance-*` on `:root`.
`motionUtilitiesCss()` emits zero-JS `[data-motion="reveal-up|reveal-fade|reveal-scale|reveal-blur"]` utilities (with `animation-timeline: view()` where supported), a `[data-loop="float"]` ambient loop, a `[data-grain]` SVG-noise overlay, and a reduced-motion guard.

## Recipes

| Id | Component | Trigger | Summary | Seen in the Framer archive |
|---|---|---|---|---|
| `reveal-up` | `Reveal` | inView | fade + rise 20px, 0.9s outQuint | default reveal — 7,681 onInView appear effects |
| `reveal-fade` | `Reveal` | inView | opacity only | 602 nodes |
| `reveal-scale` | `Reveal` | inView | fade + scale 0.94 → 1 | 479 nodes |
| `reveal-left` / `reveal-right` | `Reveal` | inView | fade + slide ±24px | 484 nodes |
| `reveal-blur` | `Reveal` | inView | fade + rise + blur 10px → 0 | 138 word-level textEffect nodes |
| `reveal-rise` | `Reveal` | mount | fade + rise 20px, spring 1.5s bounce 0 | 525 onMount nodes (Padel Club hero) |
| `stagger` | `Stagger` + `StaggerItem` | inView | reveal children in sequence | textEffect delays 0.08s+ |
| `text-split` | `TextReveal` | inView | word / char / line tokens, y 14 + blur 6 → 0 | 1,274 text effects |
| `marquee` | `Marquee` | always | seamless ticker, eases to stop on hover | 145 tickerEffect nodes, 40–50 px/s dominant; Padel `Ticker.tsx` |
| `circular-text` | `CircularText` | always | text on a spinning ring, eases to stop on hover | Padel `Circular_Text.tsx`; loop rotate 360 ×98 |
| `counter` | `Counter` | inView | count-up number, tabular figures | `CountUp` ×30, `Counter` ×42 |
| `scroll-progress` | `ScrollProgress` | scroll | fixed top progress bar | `ReadingProgress` ×6 |
| `scroll-parallax` | `Parallax` | scroll | drift on scroll | `ParallaxMedia` ×24, `FotoParallax` ×21 |
| `float` | `Float` | always | gentle mirrored drift (y ±8px, 2.4s per leg, in-out-sine) | loopEffect mirror y -8 ×18 (460 loops total) |
| `grain` | `Grain` | always | canvas film-grain overlay cycling noise tiles (opacity, density, fps, scale) | Morph `GrainOverlay`; archive `Grain` ×103 + `Grana` ×33 |
| `pixel-wipe` | `PixelWipe` | controlled (`active`) | full-viewport pixel-cell curtain, bottom-to-top cover then clear | Morph `PixelWipe`; archive Pixel* family |

## Usage

```tsx
import { Reveal, Stagger, StaggerItem, TextReveal, Marquee, CircularText, Counter, ScrollProgress, Parallax, Float, Grain, PixelWipe } from "@navin_hill/ui-studio-motion/react"

<Reveal variant="rise" delay={0.3}><h1>Padel loves rookies</h1></Reveal>
<TextReveal text="Built only for padel." as="h2" by="word" y={16} blur={8} />
<Stagger stagger={0.08}>
  <StaggerItem>…</StaggerItem>
  <StaggerItem>…</StaggerItem>
</Stagger>
<Marquee speed={45} gap={28}>…ticker items…</Marquee>
<CircularText text="Book · Play · Repeat ·" repeat={2} duration={18}>…centre…</CircularText>
<Counter value={45000} prefix="$" duration={1.6} />
<Float amplitude={8} duration={2.4}><Badge /></Float>
<Grain opacity={0.05} density={0.14} fps={12} />                       // absolute inside a relative section
<PixelWipe active={covering} onCovered={() => navigate(next)} color="var(--highlight)" />
```

Templates reference recipes by id (`template.motion: ["reveal-rise", "marquee", …]`) and only import from this package — never hand-written keyframes.

## Build & test

```bash
pnpm --filter @navin_hill/ui-studio-motion test
pnpm --filter @navin_hill/ui-studio-motion typecheck
pnpm --filter @navin_hill/ui-studio-motion build
```