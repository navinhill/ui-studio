# @navin_hill/ascii

## 0.1.1

- Fix `mount()` flat `cols * rows` frame rendering (newline-free buffers emitted by `compileSceneToPiece()` 200×100 Scene Studio presets) so all rows draw cleanly on `<canvas>`.
- Clarify package metadata and README to report the exact 246 registered animated pieces.

## 0.1.0

- Initial public release in `ui-studio`: 246 listed animated pieces (plus 21 draft landmark scenes kept in `src/pieces` but not yet listed, importable by path), 7 upstream pieces, layered Scene Studio engine, 57 named palette swatch maps, browser Image/SVG synthesizer, Banner composer, authoring kit, animated SVG & terminal output, and `ui-studio` theme token bridge (`native` | `theme-ink` | `theme-palette`).
