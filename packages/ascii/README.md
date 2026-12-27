# @navin_hill/ascii

Framework-agnostic animated ASCII art engine, 246 animated pieces (scenes & world landmarks, UI widgets, charts & telemetry, logos, brands, distros, 3D/physics/nature/generative), layered Scene Studio, Image/SVG synthesizer, Banner composer, authoring kit, animated SVG & terminal output, and `ui-studio` OKLCH theme bridge.

Derived from [ascii.rest](https://github.com/bas3line/ascii) by `@bas3line` (MIT) and `@navin_hill` (`jamesnavinhill/ascii`).

## Subpath exports

- `@navin_hill/ascii` — `mount`, `load`, `names`, `canvas`, `isPiece`, `remapPieceToTheme`, `readStudioThemePalette`
- `@navin_hill/ascii/pieces` & `@navin_hill/ascii/pieces/<slug>` — 246 tree-shakeable animated pieces
- `@navin_hill/ascii/react` — `<Ascii />` and `<Banner />` React components with `colorMode="native" | "theme-ink" | "theme-palette"`
- `@navin_hill/ascii/element` — `<ascii-art>` zero-dependency Web Component
- `@navin_hill/ascii/banner` — Animated block-letter banner generator
- `@navin_hill/ascii/studio` — Modular 200×100 layered scene engine, Bayer dithering, presets, and `compileSceneToCode()`
- `@navin_hill/ascii/swatches` — Named palette swatch maps (`labelsFor(slug)`)
- `@navin_hill/ascii/make` — Browser SVG/image-to-ASCII vectorizer & piece code generator
- `@navin_hill/ascii/kit` & `@navin_hill/ascii/kit/recipes` — Composable authoring kit
- `@navin_hill/ascii/svg` & `@navin_hill/ascii/terminal` — Animated SVG and ANSI terminal playback

## Listed pieces and draft landmarks

The library lists 246 pieces: every name in `load`, `names`, `@navin_hill/ascii/pieces`, the Studio catalog and the MCP `search_ascii` tool. Twenty-one landmark scenes (`fuji`, `giza`, `santorini`, `tokyo-night`, and so on) are kept in `src/pieces` as drafts and are deliberately not listed yet; they stay importable by path (`@navin_hill/ascii/pieces/fuji`). To list one, remove its slug from `HIDDEN` in `scripts/gen.ts` and run `pnpm --filter @navin_hill/ascii gen`, which rewrites `src/library.ts` and `src/pieces/index.ts`.
