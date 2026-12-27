# `@navin_hill/ui-studio-theme`

Framework-agnostic parametric OKLCH theme engine for **ui-studio**. Zero React, Next.js, or Tailwind runtime lock-in — depends only on `culori` and works in plain HTML/CSS, React, Vue, Svelte, Solid, Astro, or SSR.

## What is included

- **Parametric `ThemeParams` model (v1)**: OKLCH semantic colors (including an optional `highlight` brand pop colour → `--highlight` / `--highlight-foreground`, falling back to the primary accent), 5 chart tones (`--chart-1..5`), independent control/surface/divider layers, full shadow scale, 4 semantic radii (`shell` / `panel` / `control` / `pill`), typography roles, shell geometry, scrollbars, header/footer chrome, builder layout semantics, and 10 background engines (4 CSS patterns + 6 WebGL shaders with 1/2/3-color mix, rotation, X/Y offset, and scale).
- **113 curated presets** across 6 groups (`navin_hill` 3, `Templates` 5, `Brands` 5, `Atelier` 35, `TweakCN` 38, `DaisyUI` 27) and **8 style profiles** (`Vega`, `Nova`, `Maia`, `Lyra`, `Mira`, `Luma`, `Sera`, `Rhea`).
- **261 font families** (47 bundled + 457 self-hosted assets) with hue-driven automatic font pairing (`detectFontPairing`).
- **Built-in WCAG AA contrast auditing and auto-repair** (`auditMode`, `fixContrast`, `pickInk`, `autoInkColor`).
- **Standalone CSS artifacts** (`default.css`, `tokens.css`, `shell.css`) for zero-JS or non-Tailwind consumers.

## Usage

### Zero-JS / Any Framework (CSS only)

```css
@import "@navin_hill/ui-studio-theme/default.css";
@import "@navin_hill/ui-studio-theme/tokens.css";
@import "@navin_hill/ui-studio-theme/shell.css";
```

### Runtime or SSR (JS / TS)

```ts
import { applyPreset, applyTheme, themeCss } from "@navin_hill/ui-studio-theme"

const theme = applyPreset("ivory-sage")

// Browser: injects <style id="ui-studio-theme"> with both :root and .dark blocks
applyTheme(theme)

// SSR / Static build: returns raw CSS string (oklch | hsl | rgb | hex)
const css = themeCss(theme, "oklch")
```

See [MAPPING.md](./MAPPING.md) for the exact source → CSS variable contract.
