---
"@navin_hill/cli": patch
"@navin_hill/ui-studio-theme": patch
---

Ship the slop-free project console template and install-flow fixes.

- Console template: removed the Overview page, hero/eyebrow copy, explainer cards, debug notices and repeated badges; landing is now the default app (or Capabilities); panels, drawers and code blocks stay on theme surfaces; added realistic sample data across apps; icon-only actions with accessible labels.
- CLI scaffolding: local server scaffolds always depend on `@navin_hill/runtime-node` even when the deployed runtime is Cloudflare/Vercel/Netlify; next steps and the README use `pnpm run doctor` (pnpm v10 reserves `pnpm doctor`) and `pnpm cli status`.
- Tool CLI template tolerates a leading `--` passed through by pnpm when invoked as `pnpm cli -- status`.
- Theme: `--code` / `--code-foreground` now resolve to the card surface so terminals, code blocks and editors blend with panels instead of rendering a grey slab.
