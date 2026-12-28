---
"@navin_hill/ui-studio-builder": patch
"@navin_hill/ui-studio-mcp": patch
"@navin_hill/ui-studio-templates": patch
---

Migrate `@navin_hill/ui-studio-builder`, `@navin_hill/ui-studio-mcp`, and `@navin_hill/ui-studio-templates` (plus the Studio app) from Zod 3 to Zod 4 (`^4.6.7`). Update builder record schemas to Zod 4's two-argument `z.record(keySchema, valueSchema)` form, constrain `useZodForm` to schemas with `FieldValues` input and output, and tighten the MCP ASCII test so draft landmarks stay unlisted.
