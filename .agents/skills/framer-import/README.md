# framer-import

Packaged skill for turning a Framer archive project into a ui-studio site template.

- `SKILL.md` — the workflow (oracle → code hydration → verify → motion audit → template port → registration → verification), rules and acceptance checklist.
- `scripts/` — the toolchain. Run `npm install` in this folder once.
  - `framer-rebuild.mjs` — Framer tree → static HTML/CSS oracle site (+ `inspect.js`, `styles.css`, `fonts.css`)
  - `build-code.mjs` + `framer-shim.mjs` — original TSX → `code-bundle.js` (classic IIFE, React 18, offline-safe)
  - `verify-site.mjs` — headless-Chrome crawl of every built page (errors, code mounts, broken images)
  - `shot.mjs` — screenshot helper (desktop/phone, full/view, scroll offset)
  - `motion-audit.mjs` — motion vocabulary audit across the archive (appear/text/hover/ticker/loop + code components)
  - `inspect.js`, `lucide-icons.json` — Alt+click node inspector + icon cache
- `references/` — `framer-tree-format.md`, `template-spec.md`, `motion-catalogue.md`, `ui-studio-integration.md`.
- `examples/` — worked examples for all five converted templates (`padel-club`, `morrow`, `hive`, `morph`, `relay`): each has its oracle `rebuild-report.json`, `verify-report.json` and `motion-audit.json`/`.md`; the matching package code lives in `packages/templates/src/templates/<slug>/`.

Quick start:

```bash
cd scripts && npm install && cd ..
node scripts/framer-rebuild.mjs "<archive>/<Project> [id]" "<out>/<slug>" "<archive>/_assets"
node scripts/build-code.mjs   "<archive>/<Project> [id]" "<out>/<slug>"
node scripts/framer-rebuild.mjs "<archive>/<Project> [id]" "<out>/<slug>" "<archive>/_assets"
node scripts/verify-site.mjs  "<out>/<slug>" 1300
node scripts/motion-audit.mjs "<archive>" --out "<out>/motion-audit.json" --md "<out>/MOTION-AUDIT.md"
```

Then follow `SKILL.md` Stage 5 to port the pages into `packages/templates`.
