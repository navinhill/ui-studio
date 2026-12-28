# @navin_hill/ui-studio-builder

## 0.1.3

### Patch Changes

- Updated dependencies [98472e4]
  - @navin_hill/ui-studio-theme@0.2.0

## 0.1.2

### Patch Changes

- Updated dependencies [663a0a2]
  - @navin_hill/ui-studio-theme@0.1.1

## 0.1.1

### Patch Changes

- ae595d7: Migrate `@navin_hill/ui-studio-builder`, `@navin_hill/ui-studio-mcp`, and `@navin_hill/ui-studio-templates` (plus the Studio app) from Zod 3 to Zod 4 (`^4.6.7`). Update builder record schemas to Zod 4's two-argument `z.record(keySchema, valueSchema)` form, constrain `useZodForm` to schemas with `FieldValues` input and output, and tighten the MCP ASCII test so draft landmarks stay unlisted.

## 0.1.0

- Initial public release: pure-TS `StudioDocument` v1 schema, graph validator, 12-column Bento & spatial layout ops, coalesced undo/redo history, share links, 32 block definitions (including `ascii-surface`), 8 starter presets, 7 shell variants, and 5 deterministic exporters (React TSX, static HTML+CSS, CLI/Registry, AppManifest, JSON).
