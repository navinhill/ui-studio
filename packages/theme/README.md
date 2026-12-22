# `@navin_hill/ui-studio-theme`

Framework-agnostic parametric theme engine for **ui-studio**. Zero React, Next.js, or Tailwind runtime lock-in — works in plain HTML/CSS, React, Vue, Svelte, Solid, Astro, or SSR.

## What is included

- **Parametric `ThemeParams` model**: OKLCH semantic colors, 5 chart tones (`--chart-1..5`), independent control/surface/divider layers, full shadow scale, semantic radii (`shell` / `panel` / `control` / `pill`), typography roles, geometry, scrollbars, and shell layout settings.
- **100 curated presets** (35 Atelier, 38 TweakCN, 27 DaisyUI) and **8 style profiles**.
- **43 font families** with automatic palette-driven font pairing (`detectFontPairing`).
- **Built-in WCAG AA contrast auditing and auto-repair** (`auditTheme`, `fixContrast`, `pickInk`, `autoInkColor`).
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

const theme = applyPreset("rosewood-manor")

// Browser: injects <style id="ui-studio-theme"> with both :root and .dark blocks
applyTheme(theme)

// SSR / Static build: returns raw CSS string
const css = themeCss(theme)
```

See [MAPPING.md](./MAPPING.md) for the exact source → CSS variable contract.
