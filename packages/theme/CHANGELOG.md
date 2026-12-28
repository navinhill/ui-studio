# @navin_hill/ui-studio-theme

## 0.1.1

### Patch Changes

- 663a0a2: Ship the slop-free project console template and install-flow fixes.
  
  - Console template: removed the Overview page, hero/eyebrow copy, explainer cards, debug notices and repeated badges; landing is now the default app (or Capabilities); panels, drawers and code blocks stay on theme surfaces; added realistic sample data across apps; icon-only actions with accessible labels.
  - CLI scaffolding: local server scaffolds always depend on `@navin_hill/runtime-node` even when the deployed runtime is Cloudflare/Vercel/Netlify; next steps and the README use `pnpm run doctor` (pnpm v10 reserves `pnpm doctor`) and `pnpm cli status`.
  - Tool CLI template tolerates a leading `--` passed through by pnpm when invoked as `pnpm cli -- status`.
  - Theme: `--code` / `--code-foreground` now resolve to the card surface so terminals, code blocks and editors blend with panels instead of rendering a grey slab.

## 0.1.0

- Initial public release: framework-agnostic OKLCH parametric `ThemeParams` engine, **Navin Teal** canonical default, 108 presets across 5 groups (`navin_hill`, `Brands`, `Atelier`, `TweakCN`, `DaisyUI`), 8 style profiles, 261 fonts with automatic hue pairing, 10 background engines with 1/2/3-color mix, 4-tier semantic radius system, WCAG AA audit & contrast fixer, and standalone CSS (`default.css`, `tokens.css`, `shell.css`).
