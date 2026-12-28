# @navin_hill/ui-studio-motion

## 0.1.1

### Patch Changes

- 3d8313a: Ship the MIT `LICENSE` in both published npm packages and add the repository homepage/bugs metadata to their manifests; point the motion README's Framer archive audit note at in-repo worked audits.

## 0.1.0

### Minor Changes

- First public release. Curated, Framer-audited motion library for ui-studio:
  - motion tokens, recipe catalogue (`reveal-rise`, `reveal-up`, `reveal-fade`, `reveal-scale`, `reveal-left`, `reveal-right`, `reveal-blur`, `stagger`, `text-split`, `marquee`, `circular-text`, `counter`, `scroll-progress`, `scroll-parallax`, `float`, `grain`, `pixel-wipe`) and zero-JS CSS emitter (`reveal-*`, `[data-loop="float"]`, `[data-grain]`)
  - React components: `Reveal`, `Stagger`, `StaggerItem`, `TextReveal`, `Marquee`, `CircularText`, `Counter`, `ScrollProgress`, `Parallax`, `Float`, `Grain`, `PixelWipe` (`@navin_hill/ui-studio-motion/react`)
  - All recipes honour `prefers-reduced-motion`.
