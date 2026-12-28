# @navin_hill/ui-studio-mcp

## 0.1.2

### Patch Changes

- Updated dependencies [663a0a2]
  - @navin_hill/ui-studio-theme@0.1.1
  - @navin_hill/ui-studio-builder@0.1.2

## 0.1.1

### Patch Changes

- ae595d7: Migrate `@navin_hill/ui-studio-builder`, `@navin_hill/ui-studio-mcp`, and `@navin_hill/ui-studio-templates` (plus the Studio app) from Zod 3 to Zod 4 (`^4.6.7`). Update builder record schemas to Zod 4's two-argument `z.record(keySchema, valueSchema)` form, constrain `useZodForm` to schemas with `FieldValues` input and output, and tighten the MCP ASCII test so draft landmarks stay unlisted.
- Updated dependencies [ae595d7]
  - @navin_hill/ui-studio-builder@0.1.1

## 0.1.0

- Initial public release: 13 MCP tools covering catalog/theme inspection, 34,201-icon search across 13 open-source libraries, 267-piece `@navin_hill/ascii` search (`search_ascii`), live Visual Builder composition, and 5-format code export. Compiled to `dist/` with bundled registry index for standalone `npx @navin_hill/ui-studio-mcp` execution.
